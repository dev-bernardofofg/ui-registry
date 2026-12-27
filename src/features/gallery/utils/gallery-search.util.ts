import type {
  IGalleryCard,
  IGalleryCategory,
} from "../types/gallery.interface";

const normalizeText = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

function hasEveryTerm(text: string, search: string) {
  const normalizedText = normalizeText(text);
  const terms = normalizeText(search).split(/\s+/);
  return terms.every((term) => normalizedText.includes(term));
}

export const searchCategories = (
  categories: IGalleryCategory[],
  search: string,
) =>
  categories
    .map((category) => ({
      ...category,
      items: category.items.filter(({ name, description }) =>
        hasEveryTerm(`${name} ${description} ${category.label}`, search),
      ),
    }))
    .filter((category) => category.items.length > 0);

// O cartão mostra só a primeira frase. Se a busca casou no resto, mostra tudo: senão, o resultado parece errado.
export function toCardDescription(
  { name, description }: IGalleryCard,
  search: string,
) {
  const [summary = description] = description.split(/(?<=\.)\s/);
  const isMatchHidden =
    hasEveryTerm(`${name} ${description}`, search) &&
    !hasEveryTerm(`${name} ${summary}`, search);
  if (isMatchHidden) return description;
  return summary;
}
