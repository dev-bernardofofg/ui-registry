import type { IThemePreset, ThemeVariables } from "./types/gallery.interface";

const toCssBlock = (selector: string, variables: ThemeVariables) => {
  const declarations = Object.entries(variables).map(
    ([name, value]) => `  --${name}: ${value};`,
  );
  return `${selector} {\n${declarations.join("\n")}\n}`;
};

export const toThemeCss = ({ light, dark }: IThemePreset) =>
  `${toCssBlock(":root", light)}\n\n${toCssBlock(".dark", dark)}\n`;

// Todos os presets vão no HTML: trocar o data-preset do <html> muda as cores sem esperar o React.
// O primeiro é o padrão e vale sem data-preset.
export const toPageThemeCss = (presets: IThemePreset[]) =>
  presets
    .map((preset, index) => {
      if (index === 0) return toThemeCss(preset);
      const attribute = `[data-preset="${preset.id}"]`;
      return [
        toCssBlock(`:root${attribute}`, preset.light),
        toCssBlock(`.dark${attribute}`, preset.dark),
      ].join("");
    })
    .join("")
    .replace(/\s*\n\s*/g, "");
