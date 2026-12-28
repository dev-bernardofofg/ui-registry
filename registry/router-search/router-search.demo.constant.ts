export const INITIAL_ENTRY =
  "/pedidos/1048?page=abc&status=late&utm_source=email";

export const STATUS_OPTIONS = [
  { value: "all", label: "Todos" },
  { value: "paid", label: "Pagos" },
  { value: "late", label: "Atrasados" },
] as const;
