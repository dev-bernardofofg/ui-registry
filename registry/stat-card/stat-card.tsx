import { TriangleAlertIcon } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import {
  EMPTY_MARK,
  EMPTY_TEXT,
  LOAD_ERROR_TEXT,
  LOADING_TEXT,
  REFRESH_ERROR_TEXT,
  TREND_ICONS,
} from "./stat-card.constant";
import type { IStatCardProps } from "./stat-card.interface";
import { isStatNumber, toTrendView } from "./stat-card.util";

// ui-registry: stat-card v0.4.0
export function StatCard({
  title,
  value,
  format,
  trend,
  isLoading = false,
  isError = false,
}: IStatCardProps) {
  const hasValue = isStatNumber(value);
  // Dado que já chegou continua na tela enquanto atualiza, ou se a atualização falha.
  const isPending = isLoading && !hasValue;
  const trendView = trend && hasValue ? toTrendView(trend) : null;
  const TrendIcon = TREND_ICONS[trendView?.direction || "unknown"];

  return (
    <Card aria-busy={isPending} className="gap-2">
      <CardHeader>
        <CardDescription>{title}</CardDescription>
      </CardHeader>
      <CardContent className="flex min-w-0 flex-col gap-1">
        {isPending ? (
          <div>
            <Skeleton aria-hidden className="h-8 w-32 max-w-full" />
            <span className="sr-only">{LOADING_TEXT}</span>
          </div>
        ) : (
          <p className="text-2xl font-semibold tabular-nums [overflow-wrap:anywhere]">
            {hasValue ? (
              format(value)
            ) : (
              <>
                <span aria-hidden>{EMPTY_MARK}</span>
                <span className="sr-only">{EMPTY_TEXT}</span>
              </>
            )}
          </p>
        )}
        {trendView && (
          <p className="flex items-start gap-1 text-sm text-muted-foreground">
            <TrendIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
            {trendView.isBad && (
              <TriangleAlertIcon
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-destructive"
              />
            )}
            <span>
              <span
                className={
                  trendView.isBad ? "text-destructive" : "text-foreground"
                }
              >
                {trendView.text}
              </span>
              {trend?.comparedTo && ` ${trend.comparedTo}`}
              <span className="sr-only">{trendView.hint}</span>
            </span>
          </p>
        )}
        {isError && !isPending && (
          <p className="text-sm text-destructive">
            {hasValue ? REFRESH_ERROR_TEXT : LOAD_ERROR_TEXT}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
