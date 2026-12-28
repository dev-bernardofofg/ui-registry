import type { ReactNode } from "react";

import type { PermissionAccess } from "@/lib/permissions.interface";

// ui-registry: permission-gate v0.5.0
export interface IPermissionGateProps {
  // O resultado de getAccess(user, action).
  access: PermissionAccess;
  children: ReactNode;
  // Para quem não pode. Padrão: nada.
  fallback?: ReactNode;
  // Enquanto a sessão carrega. Padrão: nada.
  loading?: ReactNode;
}
