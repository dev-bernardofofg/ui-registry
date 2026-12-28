import { SearchInput } from "@/components/search-input/search-input";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";
import { useDemoSearchParams } from "@/demos/use-demo-search-params";
import { useUrlState } from "@/hooks/use-url-state";

import { PAGE_URL_TITLE } from "./url-state.demo.constant";
import { demoSearchSchema } from "./url-state.demo.schema";

export function PageUrlList() {
  // Em Next.js: useUrlState(schema, useSearchParams()).
  const params = useDemoSearchParams();
  const [search, setSearch] = useUrlState(demoSearchSchema, params);

  return (
    <DemoState title={PAGE_URL_TITLE}>
      <SearchInput
        label="Buscar pedido"
        value={search.q}
        onChange={(q) => setSearch({ q })}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          aria-pressed={search.late}
          onClick={() => setSearch({ late: !search.late })}
        >
          Atrasados
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            // Duas mudanças antes de a tela desenhar: a segunda não apaga a primeira.
            void setSearch({ late: true });
            void setSearch({ status: ["paid"] });
          }}
        >
          Atrasados e pagos
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setSearch({ page: search.page + 1 })}
        >
          Ir para a página {search.page + 1}
        </Button>
      </div>
      <DemoOutput label="Search da página" value={search} />
    </DemoState>
  );
}
