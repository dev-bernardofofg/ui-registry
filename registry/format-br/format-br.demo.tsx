import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DemoState } from "@/demos/demo-state";

import { FORMAT_GROUPS } from "./format-br.demo.constant";

export function Demo() {
  return (
    <div className="grid gap-4">
      {FORMAT_GROUPS.map((group) => (
        <DemoState key={group.title} title={`${group.title}: ${group.usage}`}>
          {/* O contêiner do Table do shadcn rola, mas não recebe foco do teclado. */}
          <div
            tabIndex={0}
            role="region"
            aria-label={`Exemplos de ${group.title}`}
            className="overflow-x-auto rounded-sm"
          >
            <table className="w-full text-sm">
              <TableHeader>
                <TableRow>
                  <TableHead>Caso</TableHead>
                  <TableHead>Entrada</TableHead>
                  <TableHead>Formatado</TableHead>
                  <TableHead>Válido</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {group.rows.map((row) => (
                  <TableRow key={row.description}>
                    <TableCell>{row.description}</TableCell>
                    <TableCell className="font-mono text-xs">
                      {row.input}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {row.output || "(vazio)"}
                    </TableCell>
                    <TableCell>
                      {row.isValid === null && "Não se aplica"}
                      {row.isValid === true && "Sim"}
                      {row.isValid === false && "Não"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </table>
          </div>
        </DemoState>
      ))}
    </div>
  );
}
