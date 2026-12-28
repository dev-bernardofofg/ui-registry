// undefined: a sessão ainda está carregando. null: ninguém entrou.
export type SessionUser<TUser> = TUser | null | undefined;

// ui-registry: permission-gate v0.5.0
export type PermissionAccess = "loading" | "allowed" | "denied";

export interface IPermissionsInput<TUser, TAction extends string> {
  rules: Record<TAction, (user: TUser) => boolean>;
}

export interface IPermissions<TUser, TAction extends string> {
  can: (user: SessionUser<TUser>, action: TAction) => boolean;
  getAccess: (user: SessionUser<TUser>, action: TAction) => PermissionAccess;
}
