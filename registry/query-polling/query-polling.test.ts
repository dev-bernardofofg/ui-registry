import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement, useState } from "react";
import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";

import { usePolling } from "@/hooks/use-polling";

it("restart é a mesma função em toda renderização", () => {
  const seen = new Set<unknown>();
  function Screen() {
    const [count, setCount] = useState(0);
    const { restart } = usePolling({
      queryKey: ["payment"],
      queryFn: async () => "pending",
      isDone: () => false,
      interval: 1000,
      timeout: 1000,
    });
    seen.add(restart);
    if (count < 2) setCount(count + 1);
    return null;
  }
  const client = new QueryClient();
  renderToString(
    createElement(QueryClientProvider, { client }, createElement(Screen)),
  );
  expect(seen.size).toBe(1);
});
