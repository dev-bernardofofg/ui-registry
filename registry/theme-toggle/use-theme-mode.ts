"use client";

// ui-registry: theme-toggle v0.3.0
import { useMemo, useSyncExternalStore } from "react";

import {
  getServerThemeMode,
  getThemeMode,
  setThemeMode,
  subscribeThemeMode,
} from "@/lib/theme-mode";

export function useThemeMode() {
  const theme = useSyncExternalStore(
    subscribeThemeMode,
    getThemeMode,
    getServerThemeMode,
  );
  return useMemo(() => ({ theme, setTheme: setThemeMode }), [theme]);
}
