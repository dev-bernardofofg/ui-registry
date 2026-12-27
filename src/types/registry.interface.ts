export interface IRegistryFile {
  path: string;
  type: string;
  target: string;
}

export interface IRegistryItemMeta {
  version: string;
  requirements: string;
  // Comando que o projeto ainda precisa rodar, quando o item não instala tudo.
  setup?: string;
}

export interface IRegistryItem {
  name: string;
  type: string;
  title: string;
  description: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: IRegistryFile[];
  docs: string;
  categories: string[];
  meta: IRegistryItemMeta;
}

export interface IRegistry {
  name: string;
  homepage: string;
  items: IRegistryItem[];
}
