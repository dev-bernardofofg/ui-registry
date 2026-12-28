import { type FormEvent, useState } from "react";

import { FilterPanel } from "@/components/filter-panel/filter-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";
import { parseSearch, toSearch } from "@/lib/url-state";

import {
  DEFAULT_FILTERS,
  DEFAULT_NOTE_FILTERS,
  INITIAL_URL,
  PREVIOUS_URL,
} from "./filter-panel.demo.constant";
import { OrderFilterFields } from "./filter-panel.demo.fields";
import type {
  INoteFilters,
  IOrderFilters,
} from "./filter-panel.demo.interface";
import { demoSearchSchema } from "./filter-panel.demo.schema";

export function Demo() {
  const [url, setUrl] = useState(INITIAL_URL);
  const [noteFilters, setNoteFilters] = useState<INoteFilters>({});
  const [submitCount, setSubmitCount] = useState(0);
  const params = new URLSearchParams(url);
  const { from, to, ...search } = parseSearch(demoSearchSchema, params);

  // Mudou o filtro: volta à página 1.
  const handleApply = ({ period, ...filters }: IOrderFilters) =>
    setUrl(
      toSearch(demoSearchSchema, { ...filters, ...period, page: 1 }, params),
    );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitCount(submitCount + 1);
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Filtros na URL">
        <form onSubmit={handleSubmit} className="flex flex-wrap gap-2">
          <FilterPanel
            value={{ ...search, period: { from, to } }}
            defaults={DEFAULT_FILTERS}
            onApply={handleApply}
          >
            {(state) => <OrderFilterFields {...state} />}
          </FilterPanel>
        </form>
        <Button
          type="button"
          variant="outline"
          onClick={() => setUrl(PREVIOUS_URL)}
        >
          Voltar
        </Button>
        <DemoOutput label="URL" value={url} />
        <DemoOutput label="Envios do formulário da tela" value={submitCount} />
      </DemoState>
      <DemoState title="Sem filtro, com título e descrição">
        <FilterPanel
          title="Filtrar notas"
          description="Mostra só as notas da cidade escolhida."
          value={noteFilters}
          defaults={DEFAULT_NOTE_FILTERS}
          onApply={setNoteFilters}
        >
          {({ draft, update }) => (
            <Input
              aria-label="Cidade da nota"
              value={draft.city || ""}
              onChange={(event) => update({ city: event.target.value })}
            />
          )}
        </FilterPanel>
        <DemoOutput label="Filtros das notas" value={noteFilters} />
      </DemoState>
    </div>
  );
}
