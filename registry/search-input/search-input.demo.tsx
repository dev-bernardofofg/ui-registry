import { type FormEvent, useState } from "react";

import { SearchInput } from "@/components/search-input/search-input";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";
import { parseSearch, toSearch } from "@/lib/url-state";

import {
  DEMO_DELAY_MS,
  FIRST_FAILURE,
  INITIAL_HISTORY,
  SLOW_PARENT_MS,
} from "./search-input.demo.constant";
import { demoSearchSchema } from "./search-input.demo.schema";

export function Demo() {
  const [history, setHistory] = useState(INITIAL_HISTORY);
  const [slowValue, setSlowValue] = useState("");
  const [calls, setCalls] = useState<string[]>([]);
  const [formSearch, setFormSearch] = useState("");
  const [submitCount, setSubmitCount] = useState(0);
  const [clearCount, setClearCount] = useState(0);
  const [appliedSearch, setAppliedSearch] = useState("");
  const [hasFailed, setHasFailed] = useState(false);

  const url = history[history.length - 1] || "";
  const { q } = parseSearch(demoSearchSchema, new URLSearchParams(url));

  const handleSearch = (next: string) =>
    setHistory([...history, toSearch(demoSearchSchema, { q: next })]);

  const handleSlowSearch = (next: string) => {
    setCalls((current) => [...current, next]);
    window.setTimeout(() => setSlowValue(next), SLOW_PARENT_MS);
  };

  const handleClearFilters = () => {
    // A chave nova descarta também o texto que ainda esperava para sair.
    setClearCount(clearCount + 1);
    setHistory([...history, ""]);
  };

  const handleFirstFailure = (next: string) => {
    if (!hasFailed) {
      setHasFailed(true);
      throw new Error(FIRST_FAILURE);
    }
    setAppliedSearch(next);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitCount(submitCount + 1);
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Valor que também muda por fora do campo">
        <SearchInput
          key={clearCount}
          label="Buscar cliente"
          value={q}
          onChange={handleSearch}
          delay={DEMO_DELAY_MS}
        />
        <Button
          type="button"
          variant="outline"
          disabled={history.length === 1}
          onClick={() => setHistory(history.slice(0, -1))}
        >
          Busca anterior
        </Button>
        <Button type="button" variant="outline" onClick={handleClearFilters}>
          Limpar filtros
        </Button>
        <DemoOutput label="URL" value={url} />
        <DemoOutput label="Buscas guardadas" value={history.length} />
      </DemoState>
      <DemoState title="Tela que demora para devolver o valor">
        <SearchInput
          label="Buscar pedido"
          value={slowValue}
          onChange={handleSlowSearch}
          delay={DEMO_DELAY_MS}
        />
        <DemoOutput label="Buscas" value={calls} />
        <DemoOutput label="Valor devolvido" value={slowValue} />
      </DemoState>
      <DemoState title="Dentro de um formulário">
        <form onSubmit={handleSubmit}>
          <SearchInput
            label="Buscar produto"
            value={formSearch}
            onChange={setFormSearch}
            delay={DEMO_DELAY_MS}
          />
        </form>
        <DemoOutput label="Produto" value={formSearch} />
        <DemoOutput label="Envios do formulário" value={submitCount} />
      </DemoState>
      <DemoState title="Tela que falha na primeira busca">
        <SearchInput
          label="Buscar contrato"
          value={appliedSearch}
          onChange={handleFirstFailure}
          delay={DEMO_DELAY_MS}
        />
        <DemoOutput label="Contrato" value={appliedSearch} />
      </DemoState>
      <DemoState title="Desabilitado">
        <SearchInput
          label="Buscar nota"
          value="NF 1048"
          onChange={setFormSearch}
          disabled
        />
      </DemoState>
    </div>
  );
}
