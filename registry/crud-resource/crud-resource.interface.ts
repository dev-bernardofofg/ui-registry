import type { z } from "zod";

// ui-registry: crud-resource v0.6.1
export type ResourceId = string | number;

export interface IResourceSchemas<
  TItem extends z.ZodType,
  TList extends z.ZodType,
  TFilters extends z.ZodType,
  TCreate extends z.ZodType,
  TUpdate extends z.ZodType,
> {
  // Conferem a resposta da API.
  item: TItem;
  list: TList;
  // Só dão o tipo: quem valida é o formulário ou a URL.
  filters: TFilters;
  create: TCreate;
  update: TUpdate;
}

export interface IResourceListRequest<TFilters> {
  filters: TFilters;
  signal: AbortSignal;
}

export interface IResourceDetailRequest {
  id: ResourceId;
  signal: AbortSignal;
}

export interface IResourceUpdateInput<TUpdate> {
  id: ResourceId;
  data: TUpdate;
}

export interface IListPatchInput {
  id: ResourceId;
  // O que a tela mandou, e o que a API devolveu.
  changes: Record<string, unknown>;
  item: Record<string, unknown>;
}

export interface IResourceApi<TFilters, TCreate, TUpdate> {
  list: (request: IResourceListRequest<TFilters>) => Promise<unknown>;
  detail: (request: IResourceDetailRequest) => Promise<unknown>;
  create: (data: TCreate) => Promise<unknown>;
  update: (input: IResourceUpdateInput<TUpdate>) => Promise<unknown>;
  remove: (id: ResourceId) => Promise<unknown>;
}

export interface IResourceOptions<
  TItem extends z.ZodType,
  TList extends z.ZodType,
  TFilters extends z.ZodType,
  TCreate extends z.ZodType,
  TUpdate extends z.ZodType,
> {
  // Primeira parte da chave: um nome por recurso.
  name: string;
  schemas: IResourceSchemas<TItem, TList, TFilters, TCreate, TUpdate>;
  api: IResourceApi<z.output<TFilters>, z.output<TCreate>, z.output<TUpdate>>;
}
