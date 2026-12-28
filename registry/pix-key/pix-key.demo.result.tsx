import { useWatch } from "react-hook-form";

import { FormSelectField } from "@/components/form/form-select-field";
import { DemoOutput } from "@/demos/demo-output";
import { detectPixKey, formatPixKey, normalizePixKey } from "@/lib/pix-key";
import { PIX_KEY_LABELS } from "@/lib/pix-key.constant";

import type { IPixKeyResultProps } from "./pix-key.demo.interface";

export function PixKeyResult({ control }: IPixKeyResultProps) {
  const { key = "", type: chosenType } = useWatch({ control });
  const types = detectPixKey(key);
  const isAmbiguous = types.length > 1;
  let type = types.find((candidate) => candidate === chosenType);
  if (types.length === 1) [type] = types;

  return (
    <>
      {isAmbiguous && (
        <FormSelectField
          control={control}
          name="type"
          label="Esta chave é"
          placeholder="Escolha"
          description="Estes 11 dígitos servem como CPF e como celular."
          options={types.map((value) => ({
            value,
            label: PIX_KEY_LABELS[value],
          }))}
        />
      )}
      <DemoOutput label="Tipos possíveis" value={types} />
      {type && (
        <DemoOutput
          label="Chave"
          value={{
            tela: formatPixKey(key, type),
            api: normalizePixKey(key, type),
          }}
        />
      )}
    </>
  );
}
