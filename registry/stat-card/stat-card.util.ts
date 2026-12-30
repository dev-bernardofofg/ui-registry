import {
  BAD_HINT,
  CHANGE_FORMATTER,
  CHANGE_PRECISION,
  GOOD_HINT,
  STABLE_TREND,
  UNKNOWN_TREND,
} from "./stat-card.constant";
import type { IStatTrend, ITrendView } from "./stat-card.interface";

// ui-registry: stat-card v0.6.1
// NaN e Infinity aparecem em conta com período anterior zerado.
export const isStatNumber = (
  value: number | null | undefined,
): value is number => typeof value === "number" && Number.isFinite(value);

export function toTrendView({
  change,
  isIncreaseGood,
}: IStatTrend): ITrendView {
  if (!isStatNumber(change)) return UNKNOWN_TREND;
  // Arredonda antes de escolher o texto: 0,04 viraria "Subiu 0%".
  const rounded = Math.round(change * CHANGE_PRECISION) / CHANGE_PRECISION;
  if (rounded === 0) return STABLE_TREND;
  const isIncrease = rounded > 0;
  const isBad = isIncrease !== isIncreaseGood;
  return {
    direction: isIncrease ? "up" : "down",
    text: `${isIncrease ? "Subiu" : "Caiu"} ${CHANGE_FORMATTER.format(Math.abs(rounded))}%`,
    isBad,
    hint: isBad ? BAD_HINT : GOOD_HINT,
  };
}
