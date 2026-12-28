export interface IRequireAuthInput {
  // Com a sessão já lida: espere por ela no beforeLoad.
  isAuthenticated: boolean;
  // O location que o beforeLoad recebe.
  location: { pathname: string; href: string };
  loginPath: string;
}

// ui-registry: router-guard v0.4.0
export interface IReturnPathOptions {
  loginPath: string;
  fallback?: string;
}
