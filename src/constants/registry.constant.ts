export const REGISTRY_SOURCE = "dev-bernardofofg/ui-registry";
export const SHADCN_CLI = "shadcn@4.24.1";
// O view traz o código antes do docs, e a saída longa chega cortada ao agente.
export const DOCS_FILTER = `node -p 'JSON.parse(require("fs").readFileSync(0)).map((item) => item.docs).join("\\n\\n")'`;
// Fixo de propósito: o texto copiado de localhost ou de um preview também leva a este endereço.
export const GALLERY_URL = "https://ui-registry-ten.vercel.app";
export const INDEX_PATH = "/";
export const ITEM_PATH_PREFIX = "/itens/";

// O HTML de cada página traz só os dados dela: o JavaScript não cresce com a quantidade de itens.
export const PAGE_DATA_ID = "gallery-data";

// A ordem daqui é a da galeria, do README e do registry.json.
export const CATEGORY_LABELS: Record<string, string> = {
  form: "Campos de formulário",
  "form-behavior": "Comportamento de formulário",
  example: "Formulários e fluxos completos",
  format: "Datas, valores e dados brasileiros",
  api: "API e TanStack Query",
  table: "Tabelas",
  route: "URL, rotas e acesso",
  ui: "Interface e estado",
};
