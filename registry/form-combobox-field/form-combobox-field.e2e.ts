import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import {
  expectEqual,
  findState,
  isFocused,
  readOutput,
} from "../../scripts/e2e.util.ts";

const FORM_STATE =
  "Interativo: envie vazio para ver o erro. Nada sai do navegador.";

export const scenarios: IE2eScenario[] = [
  {
    name: "busca pelo rótulo, sem acento, e escolhe pelo teclado",
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      const city = form.getByRole("combobox", { name: "Destino" });
      await city.focus();
      await page.keyboard.press("ArrowDown");
      const search = page.getByPlaceholder("Buscar cidade");
      await expectEqual(() => isFocused(search), true);
      await page.keyboard.type("sao p");
      const options = page.getByRole("option");
      await expectEqual(() => options.allTextContents(), ["São Paulo"]);
      await page.keyboard.press("Enter");
      await expectEqual(() => city.textContent(), "São Paulo");
      await expectEqual(() => isFocused(city), true);
      await expectEqual(() => readOutput(demo), {
        origin: "",
        address: { city: "c-17" },
      });
      // O value é "c-17": busca por ele não acha nada.
      await city.click();
      await page.keyboard.type("c-17");
      await expectEqual(
        () => page.getByText("Nenhuma cidade encontrada").count(),
        1,
      );
    },
  },
  {
    name: "abre na opção escolhida, marcada para leitor de tela",
    run: async ({ page, demo }) => {
      await findState(demo, "Preenchido").getByRole("combobox").click();
      const chosen = page.getByRole("option", { name: "João Pessoa" });
      await expectEqual(() => chosen.getAttribute("aria-checked"), "true");
      await expectEqual(() => chosen.getAttribute("aria-selected"), "true");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
      await expectEqual(
        () => findState(demo, "Preenchido").getByRole("combobox").textContent(),
        "Maceió",
      );
    },
  },
  {
    name: "em Dialog: rola com o mouse, clique escolhe, Esc fecha só a lista",
    run: async ({ page, demo }) => {
      await demo.getByRole("button", { name: "Abrir dialog" }).click();
      const dialog = page.getByRole("dialog", { name: "Transferir" });
      const city = dialog.getByRole("combobox", { name: "Nova cidade" });
      await city.click();
      const list = page.getByRole("listbox");
      await list.hover();
      await page.mouse.wheel(0, 400);
      await expectEqual(
        () => list.evaluate((element) => element.scrollTop > 0),
        true,
      );
      await page.getByRole("option", { name: "Vitória" }).click();
      await expectEqual(() => city.textContent(), "Vitória");
      await expectEqual(() => dialog.isVisible(), true);
      await city.press("Enter");
      await page.keyboard.type("recife");
      await page.keyboard.press("Enter");
      await expectEqual(() => city.textContent(), "Recife");
      await city.press("Enter");
      await expectEqual(() => list.count(), 1);
      await page.keyboard.press("Escape");
      await expectEqual(() => list.count(), 0);
      await expectEqual(() => dialog.isVisible(), true);
      await expectEqual(() => isFocused(city), true);
    },
  },
  {
    name: "o escolhido mantém o rótulo quando a lista muda",
    run: async ({ page, demo }) => {
      const state = findState(
        demo,
        "A lista muda, e o escolhido mantém o rótulo",
      );
      const city = state.getByRole("combobox");
      await city.click();
      await page.getByRole("option", { name: "Natal" }).click();
      await state.getByRole("button", { name: "Só a região Sul" }).click();
      await city.click();
      await expectEqual(() => page.getByRole("option").count(), 3);
      await page.keyboard.press("Escape");
      await expectEqual(() => city.textContent(), "Natal");
    },
  },
  {
    name: "abrir a lista não acusa erro antes da escolha",
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      const origin = form.getByRole("combobox", { name: "Origem" });
      await origin.click();
      await expectEqual(() => page.getByRole("listbox").count(), 1);
      await page.keyboard.type("nat");
      await expectEqual(() => form.getByRole("alert").count(), 0);
      await page.keyboard.press("Escape");
      await expectEqual(() => isFocused(origin), true);
      await expectEqual(() => form.getByRole("alert").count(), 0);
      await page.keyboard.press("Tab");
      await expectEqual(
        () => form.getByRole("alert").allTextContents(),
        ["Escolha a origem"],
      );
    },
  },
  {
    name: "envio com erro foca o primeiro inválido, na ordem da tela",
    width: 375,
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      const origin = form.getByRole("combobox", { name: "Origem" });
      const city = form.getByRole("combobox", { name: "Destino" });
      const submit = form.getByRole("button", { name: "Enviar" });
      await submit.click();
      await expectEqual(() => isFocused(origin), true);
      await expectEqual(() => origin.getAttribute("aria-invalid"), "true");
      await origin.click();
      await page.getByRole("option", { name: "Belém" }).click();
      await submit.click();
      await expectEqual(() => isFocused(city), true);
    },
  },
  {
    name: "opção desabilitada não é escolhida",
    run: async ({ page, demo }) => {
      const city = findState(demo, "Vazio, com descrição").getByRole(
        "combobox",
      );
      await city.click();
      await page.keyboard.type("manaus");
      const manaus = page.getByRole("option", { name: "Manaus" });
      await expectEqual(() => manaus.getAttribute("aria-disabled"), "true");
      await page.keyboard.press("Enter");
      await page.keyboard.press("Escape");
      await expectEqual(() => city.textContent(), "Selecione");
    },
  },
  {
    name: "reset e setValue aparecem na tela",
    run: async ({ demo }) => {
      const form = findState(demo, FORM_STATE);
      const city = form.getByRole("combobox", { name: "Destino" });
      await form.getByRole("button", { name: "Preencher" }).click();
      await expectEqual(() => city.textContent(), "Recife");
      await form.getByRole("button", { name: "Limpar" }).click();
      await expectEqual(() => city.textContent(), "Selecione a cidade");
    },
  },
  {
    name: "com tudo aberto em 375 px, sem rolagem lateral nem id repetido",
    width: 375,
    run: async ({ page, demo }) => {
      await findState(demo, FORM_STATE)
        .getByRole("button", { name: "Enviar" })
        .click();
      await expectEqual(
        () => findState(demo, FORM_STATE).getByRole("alert").count(),
        2,
      );
      await demo.getByRole("button", { name: "Abrir dialog" }).click();
      await page.getByRole("dialog").getByRole("combobox").click();
      await expectEqual(() => page.getByRole("option").count(), 18);
      await checkView({ page, demo });
    },
  },
  {
    name: "clicar fora só fecha a lista, sem acionar o que está embaixo",
    run: async ({ page, demo }) => {
      await page.setViewportSize({ width: 1280, height: 2000 });
      const outside = demo.getByRole("button", { name: "Só a região Sul" });
      const box = await outside.boundingBox();
      if (!box) throw new Error("O botão não está na tela.");
      const trigger = findState(demo, "Vazio, com descrição").getByRole(
        "combobox",
      );
      await trigger.click();
      await expectEqual(() => page.getByRole("listbox").count(), 1);
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await expectEqual(() => page.getByRole("listbox").count(), 0);
      await expectEqual(() => outside.textContent(), "Só a região Sul");
      await expectEqual(() => isFocused(trigger), true);
    },
  },
  {
    name: "a lista muda aberta, e Enter escolhe a primeira que ficou",
    run: async ({ page, demo }) => {
      const state = findState(
        demo,
        "A lista muda, e o escolhido mantém o rótulo",
      );
      const trigger = state.locator("button[role=combobox]");
      await trigger.click();
      await expectEqual(() => page.getByRole("option").count(), 18);
      // Pelo DOM: com a lista aberta, o clique do mouse não chega no botão.
      await state
        .locator("button", { hasText: "Só a região Sul" })
        .dispatchEvent("click");
      await expectEqual(() => page.getByRole("option").count(), 3);
      await page.keyboard.press("Enter");
      await expectEqual(() => trigger.textContent(), "Curitiba");
    },
  },
];
