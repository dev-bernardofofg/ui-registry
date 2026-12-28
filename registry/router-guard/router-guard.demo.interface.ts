export interface IDemoSession {
  isSignedIn: () => boolean;
  setSignedIn: (isSignedIn: boolean) => void;
  // Quantas vezes o loader da rota fechada rodou.
  getLoadCount: () => number;
  countLoad: () => void;
}

export interface IDemoContext {
  session: IDemoSession;
}
