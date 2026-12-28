// Navegador falso do teste.
export interface IFakeMedia extends EventTarget {
  matches: boolean;
}

export interface IFakeRootStyle {
  colorScheme: string;
}

export interface IFakeRoot {
  style: IFakeRootStyle;
  isDark: boolean;
}
