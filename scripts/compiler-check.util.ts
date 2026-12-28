import { transformAsync } from "@babel/core";
import { reactCompilerPreset } from "@vitejs/plugin-react";

import { COMPILER_PROBE, COMPILER_RUNTIME } from "./compiler-check.constant.ts";

// O Compiler desiste de um componente sem avisar, e aí a tela que congelaria passa no roteiro.
export async function findCompilerErrors() {
  const { preset } = reactCompilerPreset();
  const result = await transformAsync(COMPILER_PROBE, {
    filename: "probe.jsx",
    babelrc: false,
    configFile: false,
    parserOpts: { plugins: ["jsx"] },
    presets: [preset],
  });
  if (result?.code?.includes(COMPILER_RUNTIME)) return [];
  return [
    "o React Compiler não compila componente com valor padrão em prop, e o roteiro deixaria passar tela congelada. Volte o `@babel/core` para ^7.29.0.",
  ];
}
