import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";

import type { IThemeToggleOption } from "./theme-toggle.interface";

// ui-registry: theme-toggle v0.5.0
export const THEME_OPTIONS: IThemeToggleOption[] = [
  { value: "light", label: "Claro", icon: SunIcon },
  { value: "dark", label: "Escuro", icon: MoonIcon },
  { value: "system", label: "Sistema", icon: MonitorIcon },
];
