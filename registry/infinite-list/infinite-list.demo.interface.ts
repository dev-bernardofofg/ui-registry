export interface IEntry {
  id: number;
  label: string;
}

export interface IEntryPage {
  items: IEntry[];
  nextPage: number | null;
}

export interface IEntriesCardProps {
  id: string;
  lastPage: number;
  // Falha na primeira vez que esta página é pedida.
  failingPage?: number;
}
