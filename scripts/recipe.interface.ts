import type { Page } from "playwright-core";

import type { Environment, IInstallContext } from "./registry.interface.ts";

export type RecipeFramework = "vite" | "next";

// Caminho no projeto e conteúdo.
export type RecipeFiles = Map<string, string>;

export interface IRecipeProject {
  items: string[];
  // As linhas de npm install da receita.
  installCommands: string[];
  files: RecipeFiles;
}

export interface IRecipe {
  name: string;
  path: string;
  title: string;
  useWhen: string;
  text: string;
  // Sem a seção do Next.js, a receita só é provada no Vite.
  projects: Partial<Record<RecipeFramework, IRecipeProject>>;
  errors: string[];
}

// O que as receitas supõem na raiz do projeto.
export interface IRecipeRoot {
  path: string;
  text: string;
  projects: Record<RecipeFramework, IRecipeProject>;
  errors: string[];
}

export interface IRecipeSet {
  recipes: IRecipe[];
  root: IRecipeRoot;
}

export interface IRecipeContext {
  page: Page;
  // O basePath do Next, ou vazio: entra antes de todo endereço.
  basePath: string;
}

export interface IRecipeScenario {
  name: string;
  // Padrão: 1280.
  width?: number;
  colorScheme?: "light" | "dark";
  // Padrão: todos em que a receita roda.
  frameworks?: RecipeFramework[];
  // Falha de API provocada de propósito aparece no console.
  expectedErrors?: RegExp;
  // Abre a página: a API falsa entra antes.
  run: (context: IRecipeContext) => Promise<void>;
}

export interface IRecipeModule {
  scenarios: IRecipeScenario[];
  // Arquivos do projeto que a receita cita e não traz, como a rota para onde ela volta.
  fixtures?: Partial<Record<RecipeFramework, Record<string, string>>>;
  // Prova também em um projeto Next com basePath.
  hasBasePath?: boolean;
}

export interface IRecipeWorkspace extends IInstallContext {
  env: Environment;
}

export interface IRecipeStep {
  recipe: IRecipe;
  module: IRecipeModule;
}

export interface IRecipeBuild {
  // Nomes das receitas, mais o que o projeto tem de diferente.
  name: string;
  root: IRecipeRoot;
  // Aplicadas nesta ordem no mesmo projeto.
  steps: IRecipeStep[];
  framework: RecipeFramework;
  basePath: string;
  directory: string;
}

export interface IFakeCall {
  method: string;
  // Sem o "/api".
  path: string;
  search: URLSearchParams;
  body: unknown;
}

export interface IFakeAnswer {
  status?: number;
  body?: unknown;
  delayMs?: number;
  headers?: Record<string, string>;
}

export interface IFakeClient {
  id: number;
  name: string;
  email: string;
  status: string;
}

export type FakeApiHandler = (call: IFakeCall) => IFakeAnswer;
