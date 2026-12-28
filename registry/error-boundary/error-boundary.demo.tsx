import { QueryClientProvider } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";

import { AppErrorBoundary } from "@/components/error-boundary/error-boundary";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";

import { demoQueryClient } from "./error-boundary.demo.constant";
import {
  BrokenPanel,
  NotFoundPanel,
  QueryPanel,
} from "./error-boundary.demo.panel";

export function Demo() {
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [page, setPage] = useState("inicial");
  const [isMissing, setIsMissing] = useState(false);
  const [reportedCount, setReportedCount] = useState(0);
  const failuresRef = useRef(2);
  const countReport = () => setReportedCount((count) => count + 1);

  const takeFailure = () => {
    failuresRef.current -= 1;
    return failuresRef.current >= 0;
  };

  return (
    <QueryClientProvider client={demoQueryClient}>
      <div className="grid gap-4 sm:grid-cols-2">
        <DemoState title="Consulta que falha duas vezes">
          {isReportOpen ? (
            <AppErrorBoundary onError={countReport}>
              <QueryPanel takeFailure={takeFailure} />
            </AppErrorBoundary>
          ) : (
            <Button type="button" onClick={() => setIsReportOpen(true)}>
              Abrir relatório
            </Button>
          )}
          <DemoOutput label="Erros enviados" value={reportedCount} />
        </DemoState>
        <DemoState title="Erro na tela, e navegação para outra">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPage("quebrada")}
            >
              Ir para a quebrada
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPage("de ajuda")}
            >
              Ir para a ajuda
            </Button>
          </div>
          <AppErrorBoundary resetKeys={[page]}>
            <BrokenPanel page={page} />
          </AppErrorBoundary>
        </DemoState>
        <DemoState title="notFound() do Next.js passa adiante">
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsMissing(true)}
          >
            Abrir pedido que não existe
          </Button>
          <ErrorBoundary
            fallback={<p className="text-sm">Página 404 do projeto</p>}
          >
            <AppErrorBoundary onError={countReport}>
              <NotFoundPanel isMissing={isMissing} />
            </AppErrorBoundary>
          </ErrorBoundary>
        </DemoState>
      </div>
    </QueryClientProvider>
  );
}
