import type { Page } from "playwright-core";

import { checkBothWidths } from "../scripts/e2e-page.util.ts";
import { expectEqual } from "../scripts/e2e.util.ts";
import type {
  FakeApiHandler,
  IRecipeContext,
  IRecipeModule,
  IRecipeScenario,
} from "../scripts/recipe.interface.ts";
import {
  countCalls,
  readAddress,
  serveApi,
} from "../scripts/recipe-api.util.ts";

const FAILED_REQUEST = /Failed to load resource/;
const PASSWORD = "senha-certa";
const SESSION_COOKIE = "session=1; Path=/";

function createSessionApi() {
  const state = { isSignedIn: false, signInDelayMs: 0, meStatus: 200 };
  const unauthorized = { status: 401, body: { message: "Unauthorized" } };
  const handle: FakeApiHandler = ({ path, body }) => {
    if (path === "/auth/login") {
      if (Object(body).password !== PASSWORD) return unauthorized;
      state.isSignedIn = true;
      return {
        status: 204,
        delayMs: state.signInDelayMs,
        headers: { "Set-Cookie": SESSION_COOKIE },
      };
    }
    if (path === "/auth/logout") {
      state.isSignedIn = false;
      return { status: 204 };
    }
    if (path === "/auth/me" && state.meStatus !== 200) {
      return { status: state.meStatus };
    }
    if (!state.isSignedIn) return unauthorized;
    if (path === "/auth/me") return { body: { name: "Ana Exemplo" } };
    return { body: ["PED-1"] };
  };
  return { state, handle };
}

async function open({ page, basePath }: IRecipeContext, address: string) {
  const { state, handle } = createSessionApi();
  const calls = await serveApi(page, handle);
  await page.goto(`${basePath}${address}`);
  await findSubmit(page).waitFor();
  return { state, calls };
}

const findSubmit = (page: Page) =>
  page.getByRole("button", { name: "Entrar", exact: true });
const findNotice = (page: Page) => page.getByText("Sua sessão expirou.");

async function signIn(page: Page, password = PASSWORD) {
  await page.getByLabel("E-mail").fill("ana@example.com");
  await page.getByLabel("Senha", { exact: true }).fill(password);
  await findSubmit(page).click();
}

export const scenarios: IRecipeScenario[] = [
  {
    name: "senha errada mostra o texto próprio, sem sair da tela",
    width: 375,
    expectedErrors: FAILED_REQUEST,
    run: async (context) => {
      const { page, basePath } = context;
      await open(context, "/login");
      await signIn(page, "errada");
      await expectEqual(
        // O Next tem um alerta próprio, vazio, fora da tela.
        () => page.getByRole("main").getByRole("alert").allTextContents(),
        ["E-mail ou senha incorretos."],
      );
      await expectEqual(async () => readAddress(page), `${basePath}/login`);
      await expectEqual(() => findNotice(page).count(), 0);
      await checkBothWidths({ page, demo: page.locator("body") });
    },
  },
  {
    name: "sem sessão leva ao login e volta à página pedida, sem o login no histórico",
    expectedErrors: FAILED_REQUEST,
    run: async (context) => {
      const { page, basePath } = context;
      await open(context, "/orders?x=1");
      await expectEqual(
        async () => readAddress(page),
        `${basePath}/login?returnTo=%2Forders%3Fx%3D1`,
      );
      await expectEqual(() => findNotice(page).count(), 0);
      await signIn(page);
      await page.getByRole("heading", { name: "Pedidos" }).waitFor();
      await expectEqual(
        async () => readAddress(page),
        `${basePath}/orders?x=1`,
      );
      await page.goBack();
      await expectEqual(async () => page.url().includes("/login"), false);
    },
  },
  ...[
    "//site.test",
    "/login",
    "/login/",
    "/login?returnTo=%2Forders",
    "/Login",
    "/LOGIN/",
    "/%6Cogin",
  ].map((returnTo): IRecipeScenario => ({
    name: `returnTo=${returnTo} vai para a página inicial`,
    expectedErrors: FAILED_REQUEST,
    run: async (context) => {
      const { page, basePath } = context;
      await open(context, `/login?returnTo=${encodeURIComponent(returnTo)}`);
      await signIn(page);
      await page.getByRole("heading", { name: "Início" }).waitFor();
      await expectEqual(async () => readAddress(page), basePath || "/");
    },
  })),
  {
    name: "clique duplo em Entrar faz uma chamada",
    expectedErrors: FAILED_REQUEST,
    run: async (context) => {
      const { page } = context;
      const { state, calls } = await open(context, "/login");
      state.signInDelayMs = 300;
      await page.getByLabel("E-mail").fill("ana@example.com");
      await page.getByLabel("Senha", { exact: true }).fill(PASSWORD);
      await findSubmit(page).dblclick();
      await page.getByRole("heading", { name: "Início" }).waitFor();
      await expectEqual(async () => countCalls(calls, "POST"), 1);
    },
  },
  {
    name: "sessão que cai avisa e volta à página, também na segunda vez",
    expectedErrors: FAILED_REQUEST,
    run: async (context) => {
      const { page, basePath } = context;
      const { state } = await open(context, "/orders");
      await signIn(page);
      for (let round = 0; round < 2; round += 1) {
        await page.getByRole("heading", { name: "Pedidos" }).waitFor();
        await page.getByText("PED-1").waitFor();
        state.isSignedIn = false;
        await page.getByRole("button", { name: "Atualizar" }).click();
        await findNotice(page).waitFor();
        await signIn(page);
      }
      await page.getByText("PED-1").waitFor();
      await expectEqual(async () => readAddress(page), `${basePath}/orders`);
    },
  },
  {
    name: "sessão que cai ao gravar leva ao login, sem toast por cima",
    expectedErrors: FAILED_REQUEST,
    run: async (context) => {
      const { page, basePath } = context;
      const { state } = await open(context, "/orders");
      await signIn(page);
      await page.getByText("PED-1").waitFor();
      state.isSignedIn = false;
      await page.getByRole("button", { name: "Cancelar pedido" }).click();
      await findNotice(page).waitFor();
      await expectEqual(() => page.locator("[data-sonner-toast]").count(), 0);
      await signIn(page);
      await page.getByText("PED-1").waitFor();
      await expectEqual(async () => readAddress(page), `${basePath}/orders`);
    },
  },
  {
    name: "sem saber quem entrou, mostra o erro em português, e tentar de novo funciona",
    frameworks: ["vite"],
    expectedErrors: /Failed to load resource|ApiError/,
    run: async ({ page }) => {
      const { state, handle } = createSessionApi();
      state.isSignedIn = true;
      state.meStatus = 503;
      await serveApi(page, handle);
      await page.goto("/orders");
      await page.getByText("Algo deu errado").waitFor();
      state.meStatus = 200;
      await page.getByRole("button", { name: "Tentar de novo" }).click();
      await page.getByText("PED-1").waitFor();
    },
  },
  {
    name: "sair leva ao login, sem o aviso de sessão expirada",
    frameworks: ["vite"],
    expectedErrors: FAILED_REQUEST,
    run: async (context) => {
      const { page, basePath } = context;
      await open(context, "/orders");
      await signIn(page);
      await page.getByRole("button", { name: "Sair" }).click();
      await findSubmit(page).waitFor();
      await expectEqual(
        async () => readAddress(page),
        `${basePath}/login?returnTo=%2Forders`,
      );
      await expectEqual(() => findNotice(page).count(), 0);
    },
  },
];

const ORDERS_BODY = `  const query = useQuery({
    queryKey: ["orders"],
    queryFn: ({ signal }) =>
      api.get("/orders", { schema: z.array(z.string()), signal }),
  });
  const cancel = useMutation({ mutationFn: () => api.delete("/orders") });`;
const CANCEL_BUTTON = `<button type="button" onClick={() => cancel.mutate()}>Cancelar pedido</button>`;

export const hasBasePath = true;
export const fixtures: IRecipeModule["fixtures"] = {
  vite: {
    "src/routes/_app/index.tsx": `import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_app/")({
  component: () => <h1>Início</h1>,
});
`,
    "src/routes/_app/orders.tsx": `import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { z } from "zod";

import { api } from "@/lib/api";

export const Route = createFileRoute("/_app/orders")({ component: Orders });

function Orders() {
  const router = useRouter();
  const queryClient = useQueryClient();
${ORDERS_BODY}
  const signOut = async () => {
    await api.post("/auth/logout");
    queryClient.clear();
    await router.invalidate();
  };
  return (
    <main>
      <h1>Pedidos</h1>
      {query.data?.map((code) => <p key={code}>{code}</p>)}
      <button type="button" onClick={() => query.refetch()}>Atualizar</button>
      ${CANCEL_BUTTON}
      <button type="button" onClick={signOut}>Sair</button>
    </main>
  );
}
`,
  },
  next: {
    "src/app/page.tsx": `export default function Page() {
  return <h1>Início</h1>;
}
`,
    "src/app/orders/page.tsx": `"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";

import { api } from "@/lib/api";

export default function Page() {
${ORDERS_BODY}
  return (
    <main>
      <h1>Pedidos</h1>
      {query.data?.map((code) => <p key={code}>{code}</p>)}
      <button type="button" onClick={() => query.refetch()}>Atualizar</button>
      ${CANCEL_BUTTON}
    </main>
  );
}
`,
  },
};
