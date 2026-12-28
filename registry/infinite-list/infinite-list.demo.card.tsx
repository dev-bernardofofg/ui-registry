import { useInfiniteQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";

import { InfiniteList } from "@/components/query/infinite-list";
import { Button } from "@/components/ui/button";
import { fakeRequest } from "@/demos/demo-api.util";
import { DemoOutput } from "@/demos/demo-output";

import { DEMO_DELAY_MS } from "./infinite-list.demo.constant";
import type { IEntriesCardProps } from "./infinite-list.demo.interface";
import { toEntryPage, toSmallPage } from "./infinite-list.demo.util";

export function EntriesCard({ id, lastPage, failingPage }: IEntriesCardProps) {
  const [requests, setRequests] = useState<number[]>([]);
  const hasFailedRef = useRef(false);
  const query = useInfiniteQuery({
    queryKey: ["infinite-list", id],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => {
      setRequests((pages) => [...pages, pageParam]);
      let error: Error | undefined;
      if (pageParam === failingPage && !hasFailedRef.current) {
        hasFailedRef.current = true;
        error = new Error("503");
      }
      const data = toEntryPage(pageParam, lastPage);
      return fakeRequest({ data, error, signal, delayMs: DEMO_DELAY_MS });
    },
    getNextPageParam: ({ nextPage }) => nextPage,
    select: ({ pages }) => pages.flatMap(({ items }) => items),
  });

  return (
    <>
      <div
        tabIndex={0}
        role="region"
        aria-label={`Lançamentos: ${id}`}
        className="h-72 overflow-y-auto rounded-md border p-3"
      >
        <InfiniteList
          query={query}
          getKey={(entry) => entry.id}
          renderItem={(entry) => (
            <div className="rounded-md bg-muted px-3 py-2 text-sm">
              {entry.label}
            </div>
          )}
        />
      </div>
      <DemoOutput label={`Páginas pedidas: ${id}`} value={requests} />
    </>
  );
}

// Um item por página: depois de carregar, o fim da lista continua à vista.
export function SmallPagesCard() {
  const [requests, setRequests] = useState<number[]>([]);
  const query = useInfiniteQuery({
    queryKey: ["infinite-list", "small"],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => {
      setRequests((pages) => [...pages, pageParam]);
      const data = toSmallPage(pageParam);
      return fakeRequest({ data, delayMs: DEMO_DELAY_MS });
    },
    getNextPageParam: (_page, pages) => pages.length + 1,
    select: ({ pages }) => pages.flat(),
  });

  return (
    <>
      <div
        tabIndex={0}
        role="region"
        aria-label="Páginas pequenas"
        className="h-72 overflow-y-auto rounded-md border p-3"
      >
        <InfiniteList
          query={query}
          getKey={(entry) => entry.id}
          renderItem={(entry) => (
            <div className="rounded-md bg-muted px-3 py-2 text-sm">
              {entry.label}
            </div>
          )}
        />
      </div>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="self-start"
        onClick={() => query.refetch()}
      >
        Atualizar
      </Button>
      <DemoOutput label="Páginas pedidas: pequenas" value={requests} />
    </>
  );
}

// Tudo cabe na tela: sem ninguém rolar, só o botão pede mais.
export function ShortCard() {
  const [requests, setRequests] = useState<number[]>([]);
  const query = useInfiniteQuery({
    queryKey: ["infinite-list", "short"],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => {
      setRequests((pages) => [...pages, pageParam]);
      const data = [{ id: pageParam, label: `Aviso ${pageParam}` }];
      return fakeRequest({ data, delayMs: DEMO_DELAY_MS });
    },
    getNextPageParam: (_page, pages) => pages.length + 1,
    select: ({ pages }) => pages.flat(),
  });

  return (
    <>
      <InfiniteList
        query={query}
        getKey={(entry) => entry.id}
        renderItem={(entry) => <p className="text-sm">{entry.label}</p>}
      />
      <DemoOutput label="Páginas pedidas: curta" value={requests} />
    </>
  );
}
