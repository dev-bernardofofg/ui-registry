export interface IStatTrend {
  // Em %, como aparece na tela: 12.5 é "12,5%". null quando não há período anterior.
  change: number | null | undefined;
  isIncreaseGood: boolean;
  comparedTo?: string;
}

// ui-registry: stat-card v0.4.0
export interface IStatCardProps {
  title: string;
  value: number | null | undefined;
  format: (value: number) => string;
  trend?: IStatTrend;
  isLoading?: boolean;
  isError?: boolean;
}

export type TrendDirection = "up" | "down" | "stable" | "unknown";

export interface ITrendView {
  direction: TrendDirection;
  text: string;
  isBad: boolean;
  // Só para o leitor de tela: na tela, a cor e o ícone de alerta dizem se é ruim.
  hint: string;
}
