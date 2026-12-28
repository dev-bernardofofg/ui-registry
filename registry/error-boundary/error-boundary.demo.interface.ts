export interface IQueryPanelProps {
  takeFailure: () => boolean;
}

export interface IBrokenPanelProps {
  page: string;
}

export interface INotFoundPanelProps {
  isMissing: boolean;
}
