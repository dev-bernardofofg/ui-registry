export const INVALID_LABEL = "Inválido";
export const UNNAMED_COLUMN = "sem nome";
export const CENTS_PER_REAL = 100;
// Fuso escrito errado falha ao criar a coluna, e não em cada célula.
export const TIME_ZONE_PROBE = "2000-01-01T00:00:00Z";

// ui-registry: data-table-columns-br v0.6.0
// As mesmas casas do formatCurrency e do formatNumber. O Intl arredonda 1.005 para 1.01, e o toFixed, para 1.00.
export const CURRENCY_ROUNDER = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
  useGrouping: false,
});
export const NUMBER_ROUNDER = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 3,
  useGrouping: false,
});
