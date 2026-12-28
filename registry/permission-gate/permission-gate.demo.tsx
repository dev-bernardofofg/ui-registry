import { useState } from "react";

import { PermissionGate } from "@/components/permission-gate/permission-gate";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fakeRequest } from "@/demos/demo-api.util";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";

import {
  MANAGER,
  MENU_ITEMS,
  SELLER,
  SESSION_DELAY_MS,
} from "./permission-gate.demo.constant";
import type { IDemoUser } from "./permission-gate.demo.interface";
import { can, getAccess } from "./permission-gate.demo.permissions";

export function Demo() {
  const [user, setUser] = useState<IDemoUser | null | undefined>(null);

  const signIn = async (next: IDemoUser) => {
    setUser(undefined);
    setUser(await fakeRequest({ data: next, delayMs: SESSION_DELAY_MS }));
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Sessão">
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => signIn(SELLER)}>
            Entrar como vendas
          </Button>
          <Button type="button" onClick={() => signIn(MANAGER)}>
            Entrar como gerência
          </Button>
          <Button type="button" variant="outline" onClick={() => setUser(null)}>
            Sair
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setUser(undefined)}
          >
            Deixar carregando
          </Button>
        </div>
        <DemoOutput label="Usuário" value={user} />
      </DemoState>
      <DemoState title="A mesma regra no menu, no botão e na rota">
        <nav aria-label="Menu" className="flex flex-wrap gap-2">
          {MENU_ITEMS.filter(({ action }) => can(user, action)).map(
            ({ action, label }) => (
              <Button key={action} type="button" variant="ghost" size="sm">
                {label}
              </Button>
            ),
          )}
        </nav>
        <PermissionGate
          access={getAccess(user, "order:cancel")}
          loading={<Skeleton className="h-9 w-40" data-testid="loading" />}
          fallback={
            <p className="text-sm text-muted-foreground">
              Sem permissão para cancelar pedidos.
            </p>
          }
        >
          <Button type="button" variant="destructive">
            Cancelar pedido
          </Button>
        </PermissionGate>
        <DemoOutput
          label="Rota de relatórios"
          value={getAccess(user, "report:read")}
        />
      </DemoState>
    </div>
  );
}
