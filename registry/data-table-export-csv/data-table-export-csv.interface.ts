export type CsvValue = string | number | boolean | null | undefined;

// ui-registry: data-table-export-csv v0.5.0
export interface ICsvColumn<TData> {
  header: string;
  getValue: (record: TData) => CsvValue;
}

export interface ICsvInput<TData> {
  rows: TData[];
  columns: ICsvColumn<TData>[];
}
