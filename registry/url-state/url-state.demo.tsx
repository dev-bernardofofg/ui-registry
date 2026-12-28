import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";
import { parseSearch, toSearch } from "@/lib/url-state";

import { INITIAL_URL, STATUS_OPTIONS } from "./url-state.demo.constant";
import { PageUrlList } from "./url-state.demo.list";
import { demoSearchSchema } from "./url-state.demo.schema";

export function Demo() {
  const [url, setUrl] = useState(INITIAL_URL);
  const params = new URLSearchParams(url);
  const values = parseSearch(demoSearchSchema, params);
  const { status } = values;

  const update = (patch: Partial<typeof values>) =>
    setUrl(toSearch(demoSearchSchema, { ...values, ...patch }, params));

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="URL">
        <div className="flex flex-col gap-2">
          <Label htmlFor="url-state-url">Edite a URL à mão</Label>
          <Input
            id="url-state-url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => update(parseSearch(demoSearchSchema, {}))}
        >
          Limpar filtros
        </Button>
        <DemoOutput label="Valores lidos" value={values} />
      </DemoState>
      <DemoState title="Filtros">
        <div className="flex flex-col gap-2">
          <Label htmlFor="url-state-q">Busca</Label>
          <Input
            id="url-state-q"
            value={values.q}
            onChange={(event) => update({ q: event.target.value, page: 1 })}
          />
        </div>
        {STATUS_OPTIONS.map(({ value, label }) => (
          <Label key={value}>
            <Checkbox
              checked={status.includes(value)}
              onCheckedChange={(isChecked) => {
                const others = status.filter((entry) => entry !== value);
                if (isChecked) others.push(value);
                update({ status: others, page: 1 });
              }}
            />
            {label}
          </Label>
        ))}
        <Label>
          <Checkbox
            checked={values.late}
            onCheckedChange={(isChecked) =>
              update({ late: isChecked === true, page: 1 })
            }
          />
          Só atrasados
        </Label>
        <Button
          type="button"
          variant="outline"
          onClick={() => update({ page: values.page + 1 })}
        >
          Próxima página
        </Button>
      </DemoState>
      <PageUrlList />
    </div>
  );
}
