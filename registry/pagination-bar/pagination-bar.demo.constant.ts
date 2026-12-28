import type { IPaginationValue } from "./pagination-bar.interface";

export const DEMO_TOTAL = 135;
export const DEMO_START: IPaginationValue = { page: 2, pageSize: 20 };
// Como quem abre um link antigo: a página não existe mais, e o tamanho está fora das opções.
export const DEMO_OLD_LINK: IPaginationValue = { page: 99, pageSize: 15 };
// ?tamanho=abc, lido com Number().
export const DEMO_BAD_SIZE: IPaginationValue = {
  page: 1,
  pageSize: Number.NaN,
};
export const DEMO_PENDING: IPaginationValue = { page: 9, pageSize: 10 };
export const DEMO_STALE_TOTAL = 5;
