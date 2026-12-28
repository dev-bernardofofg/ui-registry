export interface IExpireEvent {
  id: number;
  returnTo: string | null;
  cachedQueries: number;
}

export interface IAccountHeaderProps {
  load: () => Promise<string>;
}
