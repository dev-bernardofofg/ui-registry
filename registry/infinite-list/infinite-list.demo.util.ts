import { PAGE_SIZE } from "./infinite-list.demo.constant";
import type { IEntry, IEntryPage } from "./infinite-list.demo.interface";

// Cada página começa pelo último item da anterior, como quando entra um registro novo no começo.
export function toEntryPage(page: number, lastPage: number): IEntryPage {
  const start = (page - 1) * (PAGE_SIZE - 1) + 1;
  const items: IEntry[] = [];
  if (lastPage > 0) {
    for (let id = start; id < start + PAGE_SIZE; id += 1) {
      items.push({ id, label: `Lançamento ${id}` });
    }
  }
  let nextPage: number | null = null;
  if (page < lastPage) nextPage = page + 1;
  return { items, nextPage };
}

// Oito itens na primeira página, e um em cada uma das outras.
export function toSmallPage(page: number): IEntry[] {
  if (page > 1) {
    const id = page + PAGE_SIZE - 1;
    return [{ id, label: `Lançamento ${id}` }];
  }
  return toEntryPage(1, 1).items;
}
