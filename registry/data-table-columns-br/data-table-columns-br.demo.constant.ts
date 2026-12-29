import type { IStatusOption } from "@/components/status-badge/status-badge.interface";

import type { IDemoSale } from "./data-table-columns-br.demo.interface";

export const SALE_STATUS = {
  pending: { label: "Aguardando", tone: "warning" },
  paid: { label: "Pago", tone: "success" },
  canceled: { label: "Cancelado", tone: "danger" },
} satisfies Record<string, IStatusOption>;

export const DOCUMENT_COLUMN_ID = "customer_document";
export const HIDDEN_DOCUMENT = [DOCUMENT_COLUMN_ID];
export const NO_HIDDEN_COLUMNS: string[] = [];

export const SALES: IDemoSale[] = [
  {
    id: "sale-1",
    code: "VEN-1",
    customer: { name: "Zélia Exemplo", document: "01234567890" },
    phone: "81900001234",
    quantity: 1200,
    total: 1234.5,
    feeCents: 990,
    dueDay: "2026-03-10",
    // 22:00 de 09/03 em São Paulo: depois da VEN-2.
    createdAt: "2026-03-09T22:00:00-03:00",
    status: "pending",
  },
  {
    id: "sale-2",
    code: "VEN-2",
    customer: { name: "Ágata Modelo", document: "012.345.678-90" },
    phone: "(81) 3000-0000",
    quantity: 2.5,
    total: 1.005,
    feeCents: 5,
    dueDay: "2026-01-31",
    createdAt: "2026-03-09T23:00:00Z",
    status: "paid",
  },
  {
    id: "sale-3",
    code: "VEN-3",
    customer: { name: "Loja Amostra; matriz", document: "12abc34501de35" },
    phone: "+5511900001234",
    quantity: 30,
    total: -12.5,
    feeCents: 100000,
    dueDay: "2025-12-31",
    // 23:59 de 08/03 em São Paulo, já 09/03 em UTC.
    createdAt: "2026-03-09T02:59:00Z",
    status: "canceled",
  },
  {
    id: "sale-4",
    code: "VEN-4",
    customer: null,
    phone: null,
    quantity: 0,
    total: 20,
    feeCents: null,
    dueDay: null,
    // 00:30 de 10/03 em São Paulo.
    createdAt: "2026-03-10T12:30:00+09:00",
    status: null,
  },
];

// A resposta crua: número em texto, CPF em número, dia que não existe, data sem fuso e status novo.
export const DIRTY_RESPONSE = `[{
  "id": "dirty-1",
  "code": "VEN-9",
  "customer": { "name": "Teste Fictício", "document": 1234567890 },
  "phone": "+51987654321",
  "quantity": "3",
  "total": "1234.5",
  "feeCents": "990",
  "dueDay": "2026-02-30",
  "createdAt": "2026-03-10T10:00:00",
  "status": "refunded"
}]`;
