import type { IPermissionGateProps } from "./permission-gate.interface";

// ui-registry: permission-gate v0.3.0
export function PermissionGate({
  access,
  children,
  fallback = null,
  loading = null,
}: IPermissionGateProps) {
  if (access === "loading") return loading;
  if (access === "denied") return fallback;
  return children;
}
