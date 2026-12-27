import type { IThemePreset, ThemeVariables } from "./types/gallery.interface";

const toCssBlock = (selector: string, variables: ThemeVariables) => {
  const declarations = Object.entries(variables).map(
    ([name, value]) => `  --${name}: ${value};`,
  );
  return `${selector} {\n${declarations.join("\n")}\n}`;
};

export const toThemeCss = ({ light, dark }: IThemePreset) =>
  `${toCssBlock(":root", light)}\n\n${toCssBlock(".dark", dark)}\n`;
