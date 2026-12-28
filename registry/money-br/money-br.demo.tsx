import { useForm, useWatch } from "react-hook-form";

import { FormCurrencyField } from "@/components/form/form-currency-field";
import { FormNumberField } from "@/components/form/form-number-field";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";
import { formatCurrency } from "@/lib/format-br";
import { fromCents, splitCents, sumCents, toCents } from "@/lib/money-br";

import {
  CENTS_ROWS,
  MAX_PARTS,
  SPLIT_DEFAULTS,
} from "./money-br.demo.constant";

export function Demo() {
  const { control } = useForm({ defaultValues: SPLIT_DEFAULTS });
  const { total, parts } = useWatch({ control });

  let shares: number[] = [];
  if (total && parts && parts <= MAX_PARTS) {
    shares = splitCents(toCents(total), parts);
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Dividir em parcelas: a soma é igual ao total">
        <FormCurrencyField control={control} name="total" label="Total" />
        <FormNumberField
          control={control}
          name="parts"
          label="Parcelas"
          description={`De 1 a ${MAX_PARTS}.`}
          min={1}
          max={MAX_PARTS}
        />
        <DemoOutput
          label="Parcelas"
          value={shares.map((cents) => formatCurrency(fromCents(cents)))}
        />
        <DemoOutput label="Soma em centavos" value={sumCents(shares)} />
      </DemoState>
      <DemoState title="Converter: multiplicar por 100 erra">
        <div
          tabIndex={0}
          role="region"
          aria-label="Exemplos de conversão"
          className="overflow-x-auto rounded-sm"
        >
          <table className="w-full text-sm">
            <TableHeader>
              <TableRow>
                <TableHead>Chamada</TableHead>
                <TableHead>Vezes 100</TableHead>
                <TableHead>Resultado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {CENTS_ROWS.map((row) => (
                <TableRow key={row.input}>
                  <TableCell className="font-mono text-xs">
                    {row.input}
                  </TableCell>
                  <TableCell className="text-muted-foreground tabular-nums">
                    {row.naive}
                  </TableCell>
                  <TableCell className="tabular-nums">{row.output}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </table>
        </div>
      </DemoState>
    </div>
  );
}
