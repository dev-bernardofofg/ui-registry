export interface IFormatRow {
  description: string;
  input: string;
  output: string;
  // null: não há validador para esse tipo de dado.
  isValid: boolean | null;
}

export interface ICurrencyFieldValues {
  empty: number | null;
  filled: number | null;
  described: number | null;
  invalid: number | null;
  disabled: number | null;
}

export interface ITextRowsInput {
  format: (value: string) => string;
  validate: (value: string) => boolean;
  valuesByDescription: Record<string, string>;
}

export interface IFormatGroup {
  title: string;
  usage: string;
  rows: IFormatRow[];
}
