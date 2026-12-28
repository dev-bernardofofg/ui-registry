import type { ReactNode } from "react";

import { COLUMN_CLASSES, EMPTY_MARK, EMPTY_TEXT } from "./detail-list.constant";
import type { IDetailListProps } from "./detail-list.interface";
import { toDetailContent } from "./detail-list.util";

// ui-registry: detail-list v0.4.0
export function DetailList<const TValues extends readonly ReactNode[]>({
  items,
  columns = 2,
  emptyText = EMPTY_TEXT,
}: IDetailListProps<TValues>) {
  return (
    <dl className={`grid gap-4 ${COLUMN_CLASSES[columns]}`}>
      {items.map((item) => {
        const content = toDetailContent(item);
        return (
          <div key={item.label} className="flex min-w-0 flex-col gap-1">
            <dt className="text-sm text-muted-foreground">{item.label}</dt>
            {/* break-words não basta: em grid, código sem espaço ainda alarga a coluna. */}
            <dd className="text-sm font-medium [overflow-wrap:anywhere]">
              {content === null ? (
                <>
                  <span aria-hidden>{EMPTY_MARK}</span>
                  <span className="sr-only">{emptyText}</span>
                </>
              ) : (
                content
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
