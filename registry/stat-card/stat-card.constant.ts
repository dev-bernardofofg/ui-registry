import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from "lucide-react";

import type { ITrendView } from "./stat-card.interface";

// ui-registry: stat-card v0.5.0
export const EMPTY_MARK = "—";
export const EMPTY_TEXT = "Sem dado";
export const LOADING_TEXT = "Carregando";
export const LOAD_ERROR_TEXT = "Não foi possível carregar";
export const REFRESH_ERROR_TEXT = "Não foi possível atualizar";
export const GOOD_HINT = ", o que é bom";
export const BAD_HINT = ", o que é ruim";
// Uma casa decimal.
export const CHANGE_PRECISION = 10;
export const CHANGE_FORMATTER = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 1,
});

export const STABLE_TREND: ITrendView = {
  direction: "stable",
  text: "Sem variação",
  isBad: false,
  hint: "",
};
export const UNKNOWN_TREND: ITrendView = {
  direction: "unknown",
  text: "Sem comparação",
  isBad: false,
  hint: "",
};

export const TREND_ICONS = {
  up: ArrowUpIcon,
  down: ArrowDownIcon,
  stable: MinusIcon,
  unknown: MinusIcon,
};
