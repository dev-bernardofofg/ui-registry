import type { IForbiddenPattern } from "./registry.interface.ts";

export const ALIAS_PREFIX = "@/";
export const UI_PREFIX = "@/components/ui/";
export const RELATIVE_PREFIX = "./";
// Fora da lista de arquivos do item: demo, testes e roteiro não são instalados.
export const DEV_FILE_PATTERN =
  /\.(?:demo(?:\.\w+)?|test|type-test(?:\.interface)?|e2e)\.tsx?$/;
// Lido só pelo tsc: aqui, no typecheck, e com as versões mínimas, no install:minimum.
export const TYPE_TEST_PATTERN = /\.type-test(?:\.interface)?\.ts$/;
export const PACKAGE_NAME_PATTERN = /^(?:@[^/]+\/)?[^/]+/;
// Arquivo cuja função pura precisa de teste.
export const PURE_FILE_PATTERN = /\.(?:util|mapper)\.ts$/;

// Chamada ou definição de hook, contexto, classe de componente e evento em JSX.
export const CLIENT_CODE_PATTERN =
  /\buse(?:[A-Z]\w*)?(?:<[^()]*>)?\(|\b(?:const|function) use[A-Z]|\bcreateContext\b|\bextends (?:React\.)?(?:Pure)?Component\b|\son[A-Z]\w*=\{/;
export const CLIENT_DIRECTIVE = '"use client";';

// Devolvem o mesmo objeto a cada render: filho que lê o estado dele congela.
export const LIVE_HOOKS = [
  "useForm",
  "useFormContext",
  "useTable",
  "useVirtualizer",
  "useWindowVirtualizer",
];
export const LIVE_NAMES = ["form", "methods", "table", "row", "virtualizer"];
// `form` fica fora: `form={formId}` é o atributo do HTML.
export const LIVE_PROP_NAMES = ["methods", "table", "row", "virtualizer"];

const TAILWIND_COLORS =
  "black|white|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";

export const FORBIDDEN_PATTERNS: IForbiddenPattern[] = [
  {
    pattern: /\.watch\(/,
    message:
      "`.watch(` congela com o React Compiler. Use `useWatch({ control })`.",
  },
  {
    pattern: /\buseReactTable\b/,
    message:
      "`useReactTable` é do TanStack Table 8. Na 9, use `useTable` com `tableFeatures`.",
  },
  {
    pattern: /@base-ui/,
    message: "Base UI não entra aqui. Use o componente do Radix.",
  },
  {
    pattern: /ui\/combobox/,
    message:
      "o `combobox` oficial traz Base UI e fecha o Dialog do Radix sem escolher. Use `popover` com `command`.",
  },
  {
    pattern: /toISOString\(\)\s*\.(?:slice|split|substring)/,
    message:
      "cortar o `toISOString()` dá o dia em UTC, e à noite já é o dia seguinte. Use `Intl` com o fuso de São Paulo.",
  },
  {
    pattern: /key=\{(?:`[^`]*\$\{)?(?:index|idx|i)\b/,
    message: "`key` com o índice mistura as linhas. Use o id do dado.",
  },
  {
    pattern: new RegExp(
      `\\b(?:bg|text|border|ring|fill|stroke|from|via|to|outline|shadow|divide|accent|caret|decoration|placeholder)-(?:${TAILWIND_COLORS})(?:-\\d+)?\\b`,
    ),
    message:
      "cor fixa. Use um token: `primary`, `muted`, `destructive`, `border`...",
  },
  {
    pattern:
      /["'`\s[(](?:#[\da-fA-F]{6}|#[\da-fA-F]{3}|(?:rgba?|hsla?|oklch)\([\d.])/,
    message: "cor fixa. Use um token: `var(--primary)`, `var(--chart-1)`...",
  },
];
