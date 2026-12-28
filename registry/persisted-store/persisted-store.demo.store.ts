import { create } from "zustand";

import { createPersistedStore } from "@/lib/persisted-store";

import {
  CITY_COLUMN,
  ORDER_VIEW_KEY,
  PAGE_SIZE_STEP,
} from "./persisted-store.demo.constant";
import {
  firstOrderViewSchema,
  orderViewSchema,
} from "./persisted-store.demo.schema";

export const useSaveErrorStore = create(() => ({ hasError: false }));

export const useOrderViewStore = createPersistedStore({
  name: ORDER_VIEW_KEY,
  version: 2,
  schema: orderViewSchema,
  defaults: {
    density: "comfortable",
    pageSize: 10,
    hiddenColumns: ["phone"],
  },
  // A versão 1 guardava a densidade como sim ou não, e não tinha hiddenColumns.
  migrate: (value, version) => {
    if (version !== 1) return value;
    const { isCompact, pageSize } = firstOrderViewSchema.parse(value);
    return { density: isCompact ? "compact" : "comfortable", pageSize };
  },
  onSaveError: () => useSaveErrorStore.setState({ hasError: true }),
});

export const toggleDensity = () =>
  useOrderViewStore.setState(({ density }) => ({
    density: density === "compact" ? "comfortable" : "compact",
  }));

export const increasePageSize = () =>
  useOrderViewStore.setState(({ pageSize }) => ({
    pageSize: pageSize + PAGE_SIZE_STEP,
  }));

export const toggleCity = () =>
  useOrderViewStore.setState(({ hiddenColumns }) => {
    if (!hiddenColumns.includes(CITY_COLUMN)) {
      return { hiddenColumns: [...hiddenColumns, CITY_COLUMN] };
    }
    return {
      hiddenColumns: hiddenColumns.filter((column) => column !== CITY_COLUMN),
    };
  });

export const resetOrderView = () =>
  useOrderViewStore.setState(useOrderViewStore.getInitialState(), true);
