import type { Locator, Page } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import {
  clickTwiceInQueue,
  expectEqual,
  findState,
  isFocused,
  readOutput,
} from "../../scripts/e2e.util.ts";

const INTERACTIVE = "Interativo";
const EXPIRES = "Expira em 2 segundos";
const IN_FLIGHT = "Prazo acaba com a consulta no ar, e ela diz pago";
const LAST_SECOND = "Pagou no último segundo, e só a consulta seguinte vê";

const LATE_OPEN = "Venceu há uma hora";
const LONG_CODE = "Código que não cabe em um QR";
const BROKEN = "Sem código e com prazo sem fuso";
const ERROR_TEXT = "Não foi possível conferir o pagamento";
const STEP_MS = 1000;

const click = (card: Locator, name: string) =>
  card.getByRole("button", { name, exact: true }).click();
const findStatus = (card: Locator) => card.locator('p[role="status"]');
const readStatus = (card: Locator) => findStatus(card).textContent();

// Em passos: entre um e outro, o React precisa desenhar.
async function passSeconds(page: Page, seconds: number) {
  for (let second = 0; second < seconds; second++) {
    await page.clock.runFor(STEP_MS);
  }
}

async function installClock(page: Page, demo: Locator) {
  await page.clock.install();
  await page.reload();
  await demo.waitFor();
}

// O que o leitor de tela ouve, na ordem.
async function openAndListen(page: Page, card: Locator) {
  await click(card, "Pagar com Pix");
  await findStatus(card).evaluate((status) => {
    const heard = [status.textContent];
    new MutationObserver(() => {
      if (heard[heard.length - 1] !== status.textContent) {
        heard.push(status.textContent);
      }
    }).observe(status, { childList: true, characterData: true, subtree: true });
    Object.assign(window, { heard });
  });
  return () => page.evaluate(() => Reflect.get(window, "heard"));
}

export const scenarios: IE2eScenario[] = [
  {
    name: "o prazo acaba com a consulta no ar, e ela decide: pago",
    run: async ({ page, demo }) => {
      const card = findState(demo, IN_FLIGHT);
      const readHeard = await openAndListen(page, card);
      await card.getByText("Pagamento confirmado").waitFor();
      await expectEqual(readHeard, [
        "Aguardando pagamento",
        "Conferindo o pagamento",
        "Pagamento confirmado",
      ]);
      await expectEqual(() => card.getByRole("img").count(), 0);
      await expectEqual(() => readOutput(demo, `onPaid: ${IN_FLIGHT}`), 1);
    },
  },
  {
    name: "resposta pendente de antes do prazo não expira sem conferir de novo",
    run: async ({ page, demo }) => {
      const card = findState(demo, LAST_SECOND);
      const readHeard = await openAndListen(page, card);
      await page.waitForTimeout(3000);
      await card.getByText("Pagamento confirmado").waitFor();
      await expectEqual(readHeard, [
        "Aguardando pagamento",
        "Conferindo o pagamento",
        "Pagamento confirmado",
      ]);
    },
  },
  {
    name: "expira, gera outro, e o foco não se perde",
    width: 375,
    run: async ({ page, demo }) => {
      await installClock(page, demo);
      const card = findState(demo, EXPIRES);
      const region = card.getByRole("region", { name: "Pagamento com Pix" });
      await click(card, "Pagar com Pix");
      const oldCode = await card.getByLabel("Pix copia e cola").inputValue();
      await card.getByRole("button", { name: "Copiar código" }).focus();
      await passSeconds(page, 70);
      await card.getByText("Código expirado").waitFor();
      await expectEqual(() => card.getByRole("img").count(), 0);
      await expectEqual(() => isFocused(region), true);

      const renew = card.getByRole("button", { name: "Gerar outro código" });
      await renew.click();
      await expectEqual(() => renew.getAttribute("aria-disabled"), "true");
      await expectEqual(() => isFocused(renew), true);
      await expectEqual(() => readStatus(card), "Aguardando pagamento");
      await expectEqual(() => isFocused(region), true);
      const newCode = await card.getByLabel("Pix copia e cola").inputValue();
      await expectEqual(async () => newCode === oldCode, false);
      await click(card, "Simular pagamento");
      await expectEqual(() => readStatus(card), "Pagamento confirmado");
      await expectEqual(() => readOutput(demo, `onPaid: ${EXPIRES}`), 1);
    },
  },
  {
    name: "clique duplo gera uma cobrança só, e a que falha deixa tentar de novo",
    run: async ({ demo }) => {
      const card = findState(demo, LATE_OPEN);
      const readCount = () => readOutput(demo, `onRenew: ${LATE_OPEN}`);
      await click(card, "Pagar com Pix");
      const renew = card.getByRole("button", { name: "Gerar outro código" });
      await renew.waitFor();
      await click(card, "Derrubar API");
      await clickTwiceInQueue(renew);
      await card.getByText("Não foi possível gerar outro código").waitFor();
      await expectEqual(readCount, 1);

      // Assim que o erro aparece, o botão já aceita outra tentativa.
      await click(card, "Religar API");
      await clickTwiceInQueue(renew);
      await expectEqual(() => readStatus(card), "Aguardando pagamento");
      await expectEqual(readCount, 2);
    },
  },
  {
    name: "a API só confirma 2 segundos depois do prazo: pago, sem passar por expirado",
    run: async ({ page, demo }) => {
      const card = findState(demo, EXPIRES);
      const readHeard = await openAndListen(page, card);
      await card.getByText("Conferindo o pagamento").waitFor();
      await page.waitForTimeout(2000);
      await expectEqual(() => readStatus(card), "Conferindo o pagamento");
      await expectEqual(
        () => card.getByRole("button", { name: "Gerar outro código" }).count(),
        0,
      );
      await click(card, "Simular pagamento");
      await expectEqual(readHeard, [
        "Aguardando pagamento",
        "Conferindo o pagamento",
        "Pagamento confirmado",
      ]);
      await expectEqual(() => readOutput(demo, `onPaid: ${EXPIRES}`), 1);
    },
  },
  {
    name: "a confirmação chega 5 minutos depois: expirado vira pago sozinho",
    width: 375,
    run: async ({ page, demo }) => {
      await installClock(page, demo);
      const card = findState(demo, EXPIRES);
      await click(card, "Pagar com Pix");
      await passSeconds(page, 300);
      await expectEqual(() => readStatus(card), "Código expirado");
      await click(card, "Simular pagamento");
      await passSeconds(page, 12);
      await expectEqual(() => readStatus(card), "Pagamento confirmado");
      await expectEqual(() => readOutput(demo, `onPaid: ${EXPIRES}`), 1);
    },
  },
  {
    name: "expirado: verificar de novo e voltar para a aba conferem na hora",
    run: async ({ page, demo }) => {
      const card = findState(demo, LATE_OPEN);
      await click(card, "Pagar com Pix");
      // Venceu faz tempo: não passa um minuto conferindo.
      await card.getByText("Código expirado").waitFor();
      const verify = card.getByRole("button", { name: "Verificar de novo" });
      await verify.click();
      await expectEqual(() => isFocused(verify), true);
      await expectEqual(() => readStatus(card), "Código expirado");
      await click(card, "Simular pagamento");
      await click(card, "Verificar de novo");
      await expectEqual(() => readStatus(card), "Pagamento confirmado");

      await page.reload();
      await click(card, "Pagar com Pix");
      await card.getByText("Código expirado").waitFor();
      await click(card, "Simular pagamento");
      await page.evaluate(() =>
        window.dispatchEvent(new Event("visibilitychange")),
      );
      await expectEqual(() => readStatus(card), "Pagamento confirmado");
    },
  },
  {
    name: "a API cai e volta: a tela segue sozinha, sem piscar",
    run: async ({ page, demo }) => {
      await installClock(page, demo);
      const card = findState(demo, EXPIRES);
      await click(card, "Derrubar API");
      const readHeard = await openAndListen(page, card);
      await passSeconds(page, 40);
      await expectEqual(readHeard, ["Aguardando pagamento", ERROR_TEXT]);
      await click(card, "Religar API");
      await click(card, "Simular pagamento");
      await passSeconds(page, 12);
      await expectEqual(readHeard, [
        "Aguardando pagamento",
        ERROR_TEXT,
        "Pagamento confirmado",
      ]);
    },
  },
  {
    name: "voltar do aplicativo do banco confere na hora, mesmo depois da falha",
    run: async ({ page, demo }) => {
      const card = findState(demo, INTERACTIVE);
      await click(card, "Derrubar API");
      await card.getByText(ERROR_TEXT).waitFor();
      await click(card, "Religar API");
      await click(card, "Simular pagamento");
      await page.evaluate(() =>
        window.dispatchEvent(new Event("visibilitychange")),
      );
      await expectEqual(() => readStatus(card), "Pagamento confirmado");
    },
  },
  {
    name: "status que o item não conhece vira erro, e nunca expirado",
    expectedErrors: /checkStatus precisa devolver/,
    run: async ({ page, demo }) => {
      await installClock(page, demo);
      const card = findState(demo, "Status sem conversão");
      const readHeard = await openAndListen(page, card);
      await passSeconds(page, 80);
      await expectEqual(readHeard, ["Aguardando pagamento", ERROR_TEXT]);
    },
  },
  {
    name: "código que não cabe no QR deixa o copia e cola, e código vazio avisa",
    width: 375,
    expectedErrors: /expiresAt/,
    run: async ({ demo }) => {
      const long = findState(demo, LONG_CODE);
      await click(long, "Pagar com Pix");
      await long.getByText("Use o copia e cola").waitFor();
      await expectEqual(() => long.getByRole("img").count(), 0);
      await expectEqual(
        async () =>
          (await long.getByLabel("Pix copia e cola").inputValue()).length,
        3000,
      );

      const broken = findState(demo, BROKEN);
      await click(broken, "Pagar com Pix");
      await broken.getByText("O código do Pix não chegou").waitFor();
      await expectEqual(() => broken.getByRole("img").count(), 0);
      await expectEqual(() => broken.getByRole("textbox").count(), 0);
      // Prazo que não dá para ler não vira contagem nem derruba a tela.
      await expectEqual(() => broken.getByRole("timer").count(), 0);
      await click(broken, "Simular pagamento");
      await expectEqual(() => readStatus(broken), "Pagamento confirmado");
    },
  },
  {
    name: "falha da API mantém o código na tela, e verificar de novo segue",
    run: async ({ demo }) => {
      const card = findState(demo, INTERACTIVE);
      await expectEqual(() => readStatus(card), "Aguardando pagamento");
      await click(card, "Derrubar API");
      await card.getByText("Não foi possível conferir").waitFor();
      await expectEqual(() => card.getByRole("img").count(), 1);
      await card.getByRole("timer").waitFor();
      await click(card, "Religar API");
      await click(card, "Simular pagamento");
      await click(card, "Verificar de novo");
      await expectEqual(() => readStatus(card), "Pagamento confirmado");
    },
  },
  {
    name: "prazo que acaba com a API fora não vira expirado",
    width: 375,
    run: async ({ page, demo }) => {
      await installClock(page, demo);
      const card = findState(demo, EXPIRES);
      await click(card, "Derrubar API");
      await click(card, "Pagar com Pix");
      await passSeconds(page, 70);
      await expectEqual(() => readStatus(card), ERROR_TEXT);
      await expectEqual(() => card.getByRole("img").count(), 0);
      await click(card, "Religar API");
      await click(card, "Verificar de novo");
      await expectEqual(() => readStatus(card), "Código expirado");
    },
  },
];
