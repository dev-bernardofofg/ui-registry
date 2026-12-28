import { RouterProvider } from "@tanstack/react-router";
import { useState } from "react";

import { DemoState } from "@/demos/demo-state";

import { createDemoRouter } from "./router-search.demo.routes";

export function Demo() {
  const [router] = useState(createDemoRouter);

  return (
    <DemoState title="Lista de pedidos, com histórico em memória">
      <RouterProvider router={router} />
    </DemoState>
  );
}
