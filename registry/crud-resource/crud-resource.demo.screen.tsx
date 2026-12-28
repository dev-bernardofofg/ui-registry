import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";

import { STATUS_OPTIONS } from "./crud-resource.demo.constant";
import type {
  ClientFilters,
  IClientsScreenProps,
} from "./crud-resource.demo.interface";

export function ClientsScreen({ resource }: IClientsScreenProps) {
  const { clients, removeElsewhere } = resource;
  const [filters, setFilters] = useState<ClientFilters>({});
  const [created, setCreated] = useState("");
  const list = useQuery(clients.list(filters));
  const detail = useQuery(clients.detail("1"));
  const create = useMutation({
    ...clients.create(),
    // Com a invalidação em onSuccess, este tomaria o lugar dela.
    onSuccess: ({ name }) => setCreated(name),
  });
  const update = useMutation(clients.update());
  const remove = useMutation(clients.remove());

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Lista: o filtro faz parte da chave">
        <div className="flex flex-wrap gap-2">
          {STATUS_OPTIONS.map((option) => (
            <Button
              key={option.id}
              type="button"
              size="sm"
              variant="outline"
              aria-pressed={option.filters.status === filters.status}
              className="aria-pressed:bg-accent"
              onClick={() => setFilters(option.filters)}
            >
              {option.label}
            </Button>
          ))}
        </div>
        {!list.data && <Skeleton className="h-20 w-full" />}
        <ul className="flex flex-col gap-2 text-sm">
          {list.data?.map((client) => (
            <li
              key={client.id}
              className="flex min-w-0 items-center justify-between gap-2"
            >
              <span className="truncate">{client.name}</span>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                aria-label={`Apagar ${client.name}`}
                onClick={() => remove.mutate(client.id)}
              >
                Apagar
              </Button>
            </li>
          ))}
        </ul>
        <Button
          type="button"
          className="self-start"
          onClick={() => create.mutate({ name: "Caio Reis", status: "active" })}
        >
          Criar Caio Reis
        </Button>
        <DemoOutput label="onSuccess da tela" value={created} />
        <Button
          type="button"
          variant="outline"
          className="self-start"
          onClick={() => removeElsewhere(2)}
        >
          Outra pessoa apaga Bia Lima
        </Button>
        {remove.error && (
          <p role="alert" className="text-sm text-destructive">
            {remove.error.message}
          </p>
        )}
      </DemoState>
      <DemoState title="Detalhe do cliente 1">
        <DemoOutput label="Detalhe" value={detail.data} />
        <Button
          type="button"
          variant="outline"
          className="self-start"
          onClick={() => update.mutate({ id: 1, data: { name: "Ana Prado" } })}
        >
          Renomear para Ana Prado
        </Button>
      </DemoState>
    </div>
  );
}
