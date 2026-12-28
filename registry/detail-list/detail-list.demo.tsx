import { DetailList } from "@/components/detail-list/detail-list";
import { Badge } from "@/components/ui/badge";
import { DemoState } from "@/demos/demo-state";
import { formatCpf, formatCurrency, formatDate } from "@/lib/format-br";

import { DEMO_CUSTOMER } from "./detail-list.demo.constant";

export function Demo() {
  const customer = DEMO_CUSTOMER;

  return (
    <div className="grid gap-4">
      <DemoState title="Preenchido, com zero e não">
        <DetailList
          items={[
            { label: "Nome", value: customer.name },
            { label: "CPF", value: customer.document, format: formatCpf },
            { label: "Saldo", value: customer.balance, format: formatCurrency },
            { label: "Pedidos", value: 0 },
            { label: "Recebe e-mail", value: customer.acceptsEmail },
            {
              label: "Cliente desde",
              value: customer.createdAt,
              format: (day) => formatDate(day),
            },
            { label: "Situação", value: <Badge>Ativo</Badge> },
          ]}
        />
      </DemoState>
      <DemoState title="Vazio">
        <DetailList
          columns={3}
          items={[
            { label: "Apelido", value: customer.nickname },
            { label: "Observação", value: customer.notes },
            { label: "Limite", value: undefined, format: formatCurrency },
          ]}
        />
      </DemoState>
      <DemoState title="Valor longo, sem espaço">
        <DetailList
          items={[
            { label: "Chave", value: customer.integrationKey },
            { label: "Ambiente", value: "Teste" },
          ]}
        />
      </DemoState>
    </div>
  );
}
