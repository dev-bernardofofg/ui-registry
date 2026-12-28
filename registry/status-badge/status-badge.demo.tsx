import { DemoState } from "@/demos/demo-state";

import {
  NEW_API_STATUS,
  ORDER_STATUSES,
  OrderStatusBadge,
} from "./status-badge.demo.constant";

export function Demo() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Um status por tom">
        <ul className="flex flex-wrap gap-2">
          {ORDER_STATUSES.map((status) => (
            <li key={status}>
              <OrderStatusBadge status={status} />
            </li>
          ))}
        </ul>
      </DemoState>
      <DemoState title="Status novo da API, que o front não conhece">
        <OrderStatusBadge status={NEW_API_STATUS} />
      </DemoState>
      <DemoState title="Sem status">
        <OrderStatusBadge status={null} />
      </DemoState>
      <DemoState title="Nome que todo objeto tem">
        <OrderStatusBadge status="constructor" />
      </DemoState>
    </div>
  );
}
