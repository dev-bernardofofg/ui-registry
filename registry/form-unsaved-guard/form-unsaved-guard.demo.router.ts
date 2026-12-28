import {
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

import { EDIT_PATH, LIST_PATH } from "./form-unsaved-guard.demo.constant";
import { ContactEdit } from "./form-unsaved-guard.demo.edit";
import { ContactList } from "./form-unsaved-guard.demo.list";

// Rotas no # do endereço: a galeria não tem router, e o Voltar do navegador funciona.
export function createDemoRouter() {
  const rootRoute = createRootRoute();
  const getParentRoute = () => rootRoute;
  const listRoute = createRoute({
    getParentRoute,
    path: LIST_PATH,
    component: ContactList,
  });
  const editRoute = createRoute({
    getParentRoute,
    path: EDIT_PATH,
    component: ContactEdit,
  });
  return createRouter({
    routeTree: rootRoute.addChildren([listRoute, editRoute]),
    history: createHashHistory(),
  });
}
