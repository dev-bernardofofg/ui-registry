import { type ESTree, parseSync, Visitor } from "vite";

import type { ILiveProp, IParsedSource } from "./registry.interface.ts";
import {
  LIVE_HOOKS,
  LIVE_NAMES,
  LIVE_PROP_NAMES,
} from "./source-check.constant.ts";

const toLine = (content: string, offset: number) =>
  content.slice(0, offset).split("\n").length;

function toMemberName(node: ESTree.Node) {
  if (node.type !== "MemberExpression") return "";
  if (node.property.type !== "Identifier") return "";
  return node.property.name;
}

// Nomes que guardam um objeto vivo: o de useForm(), useTable()..., e a linha de `rows.map((row) => ...)`.
function readLiveNames(program: ESTree.Program) {
  const names = new Set(LIVE_NAMES);
  new Visitor({
    VariableDeclarator({ id, init }) {
      if (id.type !== "Identifier" || init?.type !== "CallExpression") return;
      if (init.callee.type !== "Identifier") return;
      if (LIVE_HOOKS.includes(init.callee.name)) names.add(id.name);
    },
    CallExpression({ callee, arguments: [callback] }) {
      if (callee.type !== "MemberExpression") return;
      if (toMemberName(callee) !== "map") return;
      if (toMemberName(callee.object) !== "rows") return;
      if (callback?.type !== "ArrowFunctionExpression") return;
      const [row] = callback.params;
      if (row?.type === "Identifier") names.add(row.name);
    },
  }).visit(program);
  return names;
}

// O React Compiler só redesenha o filho quando a prop muda, e estes objetos são sempre os mesmos.
function readLiveProps(program: ESTree.Program, content: string) {
  const liveNames = readLiveNames(program);
  const props: ILiveProp[] = [];
  new Visitor({
    JSXOpeningElement(element) {
      if (element.name.type !== "JSXIdentifier") return;
      const component = element.name.name;
      // Em elemento do HTML, `form` é o id do formulário.
      if (/^[a-z]/.test(component)) return;
      for (const attribute of element.attributes) {
        if (attribute.type !== "JSXAttribute") continue;
        if (attribute.name.type !== "JSXIdentifier") continue;
        if (attribute.value?.type !== "JSXExpressionContainer") continue;
        const { expression } = attribute.value;
        if (expression.type !== "Identifier") continue;
        const { name } = attribute.name;
        const isLive =
          LIVE_PROP_NAMES.includes(name) || liveNames.has(expression.name);
        if (!isLive) continue;
        props.push({
          key: `${component}.${name}`,
          line: toLine(content, attribute.start),
        });
      }
    },
  }).visit(program);
  return props;
}

export function parseSource(fileName: string, content: string): IParsedSource {
  const { program, module, comments } = parseSync(fileName, content);
  // Troca comentário por espaço, sem mudar o número das linhas: comentário pode citar o que é proibido.
  let code = content;
  for (const { start, end } of comments) {
    const blank = content.slice(start, end).replace(/[^\n]/g, " ");
    code = code.slice(0, start) + blank + code.slice(end);
  }

  const imports = module.staticImports.map(
    ({ moduleRequest }) => moduleRequest.value,
  );
  for (const { entries } of module.staticExports) {
    for (const { moduleRequest } of entries) {
      if (moduleRequest) imports.push(moduleRequest.value);
    }
  }
  for (const { moduleRequest } of module.dynamicImports) {
    const [, specifier] =
      /^["'`]([^"'`$]+)["'`]$/.exec(
        content.slice(moduleRequest.start, moduleRequest.end),
      ) || [];
    if (specifier) imports.push(specifier);
  }
  return { code, imports, liveProps: readLiveProps(program, content) };
}
