import type { Browser, Locator, Page } from "playwright-core";

export interface IE2eContext {
  page: Page;
  // A demo do item, sem o resto da galeria.
  demo: Locator;
}

export interface IE2eScenario {
  name: string;
  // Tela de celular: 375. Padrão: 1280.
  width?: number;
  // Fuso do navegador, como "Asia/Tokyo". Padrão: o da máquina.
  timeZone?: string;
  // Só para o cenário que provoca um erro de propósito.
  expectedErrors?: RegExp;
  run: (context: IE2eContext) => Promise<void>;
}

export interface IE2eModule {
  scenarios: IE2eScenario[];
}

export interface IE2eTask {
  item: string;
  name: string;
  origin: string;
  // Sem ele, o próprio roteiro abre a página, e não há [data-demo].
  path?: string;
  width: number;
  colorScheme: "light" | "dark";
  timeZone?: string;
  expectedErrors?: RegExp;
  run: (context: IE2eContext) => Promise<void>;
}

export interface IE2eResult {
  item: string;
  name: string;
  error: string;
}

export interface IE2eRunInput {
  browser: Browser;
  tasks: IE2eTask[];
}

export interface IGalleryServer {
  origin: string;
  close: () => Promise<void>;
}
