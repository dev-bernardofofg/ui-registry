import { StatCard } from "@/components/stat-card/stat-card";
import { DemoState } from "@/demos/demo-state";
import { formatCurrency } from "@/lib/format-br";

import { COMPARED_TO } from "./stat-card.demo.constant";

export function Demo() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Subir é bom">
        <StatCard
          title="Vendas em novembro"
          value={48250.9}
          format={formatCurrency}
          trend={{
            change: 12.5,
            isIncreaseGood: true,
            comparedTo: COMPARED_TO,
          }}
        />
      </DemoState>
      <DemoState title="Subir é ruim">
        <StatCard
          title="Cancelamentos"
          value={37}
          format={String}
          trend={{ change: 8, isIncreaseGood: false, comparedTo: COMPARED_TO }}
        />
      </DemoState>
      <DemoState title="Zero, que é dado">
        <StatCard
          title="Reembolsos"
          value={0}
          format={formatCurrency}
          trend={{ change: -100, isIncreaseGood: false }}
        />
      </DemoState>
      <DemoState title="Sem dado">
        <StatCard
          title="Ticket médio"
          value={null}
          format={formatCurrency}
          trend={{ change: 3, isIncreaseGood: true }}
        />
      </DemoState>
      <DemoState title="Sem período anterior">
        <StatCard
          title="Clientes novos"
          value={12}
          format={String}
          trend={{ change: Number.POSITIVE_INFINITY, isIncreaseGood: true }}
        />
      </DemoState>
      <DemoState title="Variação que some no arredondamento">
        <StatCard
          title="Conversão"
          value={3}
          format={(value) => `${value}%`}
          trend={{ change: 0.04, isIncreaseGood: true }}
        />
      </DemoState>
      <DemoState title="Carregando">
        <StatCard
          title="Vendas"
          value={undefined}
          format={formatCurrency}
          isLoading
        />
      </DemoState>
      <DemoState title="Erro, sem dado">
        <StatCard
          title="Vendas"
          value={undefined}
          format={formatCurrency}
          isError
        />
      </DemoState>
      <DemoState title="Erro ao atualizar, com dado">
        <StatCard
          title="Vendas"
          value={48250.9}
          format={formatCurrency}
          isError
        />
      </DemoState>
      <DemoState title="Valor longo">
        <StatCard
          title="Volume no ano"
          value={123456789012.34}
          format={formatCurrency}
        />
      </DemoState>
    </div>
  );
}
