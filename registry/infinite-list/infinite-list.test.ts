import { describe, expect, it } from "vitest";

import { toUniqueItems } from "@/components/query/infinite-list.util";

describe("toUniqueItems", () => {
  it("mostra uma vez o item que voltou na página seguinte, na ordem original", () => {
    const items = [
      { id: 1, page: 1 },
      { id: 2, page: 1 },
      { id: 2, page: 2 },
      { id: 3, page: 2 },
    ];
    expect(toUniqueItems(items, ({ id }) => id)).toEqual([
      { id: 1, page: 1 },
      { id: 2, page: 1 },
      { id: 3, page: 2 },
    ]);
  });

  it("aceita lista vazia", () => {
    expect(toUniqueItems([], String)).toEqual([]);
  });
});
