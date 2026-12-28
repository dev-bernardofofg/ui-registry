import { createPermissions } from "@/lib/permissions";

import type { IDemoUser } from "./permission-gate.demo.interface";

export const { can, getAccess } = createPermissions({
  rules: {
    "order:read": () => true,
    "order:cancel": (user: IDemoUser) => user.role === "manager",
    "report:read": (user: IDemoUser) => user.role === "manager",
  },
});
