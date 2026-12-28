import { useForm } from "react-hook-form";

import { FormTextField } from "@/components/form/form-text-field";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DemoState } from "@/demos/demo-state";
import { detectPixKey } from "@/lib/pix-key";
import { PIX_KEY_LABELS } from "@/lib/pix-key.constant";

import { PIX_KEY_DEFAULTS, PIX_KEY_EXAMPLES } from "./pix-key.demo.constant";
import { PixKeyResult } from "./pix-key.demo.result";

export function Demo() {
  const { control } = useForm({ defaultValues: PIX_KEY_DEFAULTS });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Digite uma chave. 81900001284 serve como CPF e celular.">
        <FormTextField
          control={control}
          name="key"
          label="Chave Pix"
          autoComplete="off"
          spellCheck={false}
        />
        <PixKeyResult control={control} />
      </DemoState>
      <DemoState title="Exemplos">
        <div
          tabIndex={0}
          role="region"
          aria-label="Exemplos de chave"
          className="overflow-x-auto rounded-sm"
        >
          <table className="w-full text-sm">
            <TableHeader>
              <TableRow>
                <TableHead>Chave</TableHead>
                <TableHead>Tipo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {PIX_KEY_EXAMPLES.map((key) => (
                <TableRow key={key}>
                  <TableCell className="font-mono text-xs">{key}</TableCell>
                  <TableCell>
                    {detectPixKey(key)
                      .map((type) => PIX_KEY_LABELS[type])
                      .join(" ou ") || "Inválida"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </table>
        </div>
      </DemoState>
    </div>
  );
}
