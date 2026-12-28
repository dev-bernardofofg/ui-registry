import type { z } from "zod";

import type { IGalleryPageData } from "../src/features/gallery/types/gallery.interface.ts";
import type {
  IRegistry,
  IRegistryItem,
} from "../src/types/registry.interface.ts";
import type { itemSourceSchema } from "./item-source.schema.ts";

export type ItemSource = z.output<typeof itemSourceSchema>;

export interface IItemSources {
  items: ItemSource[];
  errors: string[];
}

// Conteúdo que o gerador escreve, por caminho.
export type GeneratedFiles = Map<string, string>;

export interface IRegistryBuild {
  sources: ItemSource[];
  registry: IRegistry;
  version: string;
  files: GeneratedFiles;
  errors: string[];
}

export interface IPackageJson {
  version: string;
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
}

// Objeto vivo passado a um filho: "BulkActions.table".
export interface ILiveProp {
  key: string;
  line: number;
}

export interface IParsedSource {
  // Sem os comentários.
  code: string;
  imports: string[];
  liveProps: ILiveProp[];
}

export interface ISourceFile extends IParsedSource {
  path: string;
  fileName: string;
}

export interface ISourceCheckInput {
  item: IRegistryItem;
  registry: IRegistry;
  // Do item.json: filho e prop que podem receber objeto vivo, com o motivo.
  allowedLiveProps: Record<string, string>;
}

export interface IForbiddenPattern {
  pattern: RegExp;
  message: string;
}

export interface ICommandOptions {
  cwd?: string;
  // Responde "n" a toda pergunta, como o `yes n |` do README.
  answerNo?: boolean;
  // Passou disso, o comando é encerrado, e a promise falha.
  limitMs?: number;
  env?: Environment;
}

export type Environment = Record<string, string>;

export interface IInstallInput {
  items: IRegistryItem[];
  allItems: IRegistryItem[];
  version: string;
  // Itens pedidos na linha de comando.
  isPartial: boolean;
}

// Devolve os erros.
export type InstallRunner = (input: IInstallInput) => Promise<string[]>;

export interface IInstallContext {
  root: string;
  cli: string;
  env: Environment;
}

export interface IInstallProject {
  directory: string;
  items: IRegistryItem[];
  // Componentes oficiais além dos que os itens já trazem.
  components?: string[];
}

// O que as demos importam e a instalação dos itens pode não trazer.
export interface IDemoNeeds {
  components: string[];
  packages: string[];
  items: IRegistryItem[];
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
  data: IGalleryPageData;
}
