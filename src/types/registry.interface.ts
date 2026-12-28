export interface IRegistryFile {
  path: string;
  type: string;
  target: string;
}

export interface IRegistryItemMeta {
  version: string;
  // Linha do item na tabela do README.
  useWhen: string;
  requirements: string;
  // "tanstack-router": o item só funciona com ele. Sem o campo, serve também no Next.js.
  framework?: string;
  // Comando que o projeto ainda precisa rodar, quando o item não instala tudo.
  setup?: string;
  // Entram na instrução copiada, no passo de adaptação.
  notes?: string[];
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
  $schema: string;
  name: string;
  homepage: string;
  items: IRegistryItem[];
}
