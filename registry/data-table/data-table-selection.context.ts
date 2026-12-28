"use client";

// ui-registry: data-table v0.4.0
import { createContext } from "react";

import type { IDataTableSelection } from "./data-table.interface";

export const DataTableSelectionContext =
  createContext<IDataTableSelection | null>(null);
