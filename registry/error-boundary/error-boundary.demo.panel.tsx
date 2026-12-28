import { useQuery } from "@tanstack/react-query";

import { fakeRequest } from "@/demos/demo-api.util";

import {
  INTERNAL_MESSAGE,
  NEXT_NOT_FOUND_DIGEST,
  REPORT_KEY,
  REQUEST_DELAY_MS,
} from "./error-boundary.demo.constant";
import type {
  IBrokenPanelProps,
  INotFoundPanelProps,
  IQueryPanelProps,
} from "./error-boundary.demo.interface";

export function QueryPanel({ takeFailure }: IQueryPanelProps) {
  const { data } = useQuery({
    queryKey: REPORT_KEY,
    queryFn: () => {
      const error = takeFailure() ? new Error(INTERNAL_MESSAGE) : undefined;
      return fakeRequest({
        data: "Relatório carregado",
        delayMs: REQUEST_DELAY_MS,
        error,
      });
    },
    throwOnError: true,
  });

  return <p className="text-sm">{data || "Carregando..."}</p>;
}

export function BrokenPanel({ page }: IBrokenPanelProps) {
  if (page === "quebrada") throw new Error(INTERNAL_MESSAGE);
  return <p className="text-sm">Página {page}</p>;
}

// O notFound() do Next.js funciona assim: lança um erro com digest, e o Next o pega mais acima.
export function NotFoundPanel({ isMissing }: INotFoundPanelProps) {
  if (isMissing) {
    throw Object.assign(new Error(NEXT_NOT_FOUND_DIGEST), {
      digest: NEXT_NOT_FOUND_DIGEST,
    });
  }
  return <p className="text-sm">Pedido encontrado</p>;
}
