import type { UseInfiniteQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";

import type {
  IQueryStateProps,
  QueryStateSource,
} from "@/components/query/query-state.interface";

// ui-registry: infinite-list v0.5.0
export type InfiniteListSource<TItem> = QueryStateSource<TItem[]> &
  Pick<
    UseInfiniteQueryResult<TItem[], unknown>,
    | "fetchNextPage"
    | "hasNextPage"
    | "isFetchingNextPage"
    | "isFetchNextPageError"
  >;

export interface IInfiniteListProps<TItem> extends Pick<
  IQueryStateProps<TItem[]>,
  "empty" | "loading" | "getErrorMessage"
> {
  query: InfiniteListSource<TItem>;
  getKey: (item: TItem) => string | number;
  renderItem: (item: TItem) => ReactNode;
  className?: string;
}

export interface ISentinelProps {
  onReach: () => void;
}
