import { RouterProvider } from "@tanstack/react-router";
import { useState } from "react";

import { DemoState } from "@/demos/demo-state";

import { createDemoRouter } from "./router-guard.demo.routes";

export function Demo() {
  const [router] = useState(createDemoRouter);

  return (
    <DemoState title="Rota fechada, com histórico em memória">
      <RouterProvider router={router} />
    </DemoState>
  );
}
