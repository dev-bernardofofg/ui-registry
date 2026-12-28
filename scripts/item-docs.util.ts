// Biblioteca não tem props: documenta as funções.
export function hasDocsSections(docs: string[]) {
  const hasSection = (...titles: string[]) =>
    docs.some((paragraph) =>
      titles.some((title) => paragraph.startsWith(`**${title}:**`)),
    );
  return (
    hasSection("Uso") && hasSection("Props", "Funções") && hasSection("Regras")
  );
}
