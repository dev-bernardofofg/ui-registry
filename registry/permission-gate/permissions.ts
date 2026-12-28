import type { IPermissions, IPermissionsInput } from "./permissions.interface";

// ui-registry: permission-gate v0.4.0
export function createPermissions<TUser, TAction extends string>({
  rules,
}: IPermissionsInput<TUser, TAction>): IPermissions<TUser, TAction> {
  const can: IPermissions<TUser, TAction>["can"] = (user, action) => {
    if (user === undefined || user === null) return false;
    // Ação que veio da API como texto pode não ter regra: sem regra, não pode.
    if (!Object.keys(rules).includes(action)) return false;
    try {
      return rules[action](user) === true;
    } catch (error) {
      // Usuário que veio incompleto da API: na dúvida, não pode, e a tela continua.
      console.error(`A regra "${action}" lançou erro. Acesso negado.`, error);
      return false;
    }
  };

  return {
    can,
    getAccess: (user, action) => {
      if (user === undefined) return "loading";
      if (can(user, action)) return "allowed";
      return "denied";
    },
  };
}
