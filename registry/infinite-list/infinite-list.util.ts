// Registro novo no começo empurra os outros: o último de uma página volta como o primeiro da seguinte.
export function toUniqueItems<TItem>(
  items: TItem[],
  getKey: (item: TItem) => string | number,
) {
  const uniqueItems = new Map<string | number, TItem>();
  for (const item of items) {
    const key = getKey(item);
    if (!uniqueItems.has(key)) uniqueItems.set(key, item);
  }
  return [...uniqueItems.values()];
}

// ui-registry: infinite-list v0.5.0
