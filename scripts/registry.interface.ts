import type { IRegistry } from "../src/types/registry.interface.ts";

export interface IPackageJson {
  version: string;
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
}

export interface IRegistrySources {
  registry: IRegistry;
  packageJson: IPackageJson;
  readme: string;
}

export interface ICommandOptions {
  cwd?: string;
  // Responde "n" a toda pergunta, como o `yes n |` do README.
  answerNo?: boolean;
}

export interface IReleaseStep {
  name: string;
  run: () => Promise<void>;
}

export interface IReleaseStepResult {
  name: string;
  error: string;
}

export interface IHtmlPage {
  fileName: string;
  title: string;
  description: string;
  // O que aparece sem JavaScript.
  content: string;
}
