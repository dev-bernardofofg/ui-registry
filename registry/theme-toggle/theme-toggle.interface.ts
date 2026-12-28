import type { LucideIcon } from "lucide-react";

// ui-registry: theme-toggle v0.4.0
export type ThemeOption = "light" | "dark" | "system";

export interface IThemeToggleOption {
  value: ThemeOption;
  label: string;
  icon: LucideIcon;
}

export interface IThemeToggleProps {
  // string | undefined: é o que o next-themes devolve.
  theme: string | undefined;
  onThemeChange: (theme: ThemeOption) => void;
  label?: string;
}
