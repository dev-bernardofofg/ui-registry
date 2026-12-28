import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";

import { RESOURCES } from "./session-expired.demo.constant";
import type {
  IAccountHeaderProps,
  IExpireEvent,
} from "./session-expired.demo.interface";
import { createDemoSession } from "./session-expired.demo.session";

// Como o cabeçalho do site: não desmonta entre uma sessão e outra.
function AccountHeader({ load }: IAccountHeaderProps) {
  const { data } = useQuery({
    queryKey: ["session-expired", "me"],
    queryFn: load,
  });
  return <DemoOutput label="Cabeçalho" value={data} />;
}

export function Demo() {
  const [events, setEvents] = useState<IExpireEvent[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [wrongPassword, setWrongPassword] = useState("");
  const [demo] = useState(() =>
    createDemoSession(({ returnTo }, cachedQueries) =>
      setEvents((list) => [
        ...list,
        { id: list.length + 1, returnTo, cachedQueries },
      ]),
    ),
  );

  const loadAll = () => {
    setAnswers({});
    for (const resource of RESOURCES) {
      // A resposta é lida da própria chamada: o cache limpo cancela a query, mas o 401 ainda chega.
      const request = demo.request(resource);
      request.then(
        (answer) =>
          setAnswers((current) => ({ ...current, [resource]: answer })),
        () => setAnswers((current) => ({ ...current, [resource]: "falhou" })),
      );
      demo.client
        .fetchQuery({
          queryKey: ["session-expired", resource],
          queryFn: () => request,
        })
        .catch(() => {});
    }
  };

  const handleWrongPassword = async () => {
    const isExpired = await demo.tryWrongPassword();
    setWrongPassword(`sessão expirada: ${isExpired}`);
  };

  return (
    <QueryClientProvider client={demo.client}>
      <div className="grid gap-4 sm:grid-cols-2">
        <DemoState title="Quem está na conta, sempre na tela">
          <AccountHeader load={demo.loadAccount} />
        </DemoState>
        <DemoState title="Três chamadas juntas">
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={loadAll}>
              Carregar tudo
            </Button>
            <Button type="button" variant="outline" onClick={demo.expire}>
              Expirar sessão
            </Button>
            <Button type="button" variant="outline" onClick={demo.signIn}>
              Entrar como Bia
            </Button>
          </div>
          <DemoOutput label="Respostas" value={answers} />
        </DemoState>
        <DemoState title="onExpire: uma linha por sessão">
          <DemoOutput label="Expirações" value={events} />
        </DemoState>
        <DemoState title="Senha errada no login">
          <Button
            type="button"
            variant="outline"
            className="self-start"
            onClick={handleWrongPassword}
          >
            Entrar com senha errada
          </Button>
          <DemoOutput label="Login" value={wrongPassword} />
        </DemoState>
      </div>
    </QueryClientProvider>
  );
}
