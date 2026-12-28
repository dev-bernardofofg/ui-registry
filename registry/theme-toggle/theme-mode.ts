import {
  DARK_QUERY,
  DEFAULT_THEME_MODE,
  THEME_KEY,
  THEME_MODES,
} from "./theme-mode.constant";
import type { ThemeMode } from "./theme-mode.interface";

// ui-registry: theme-toggle v0.4.0
const listeners = new Set<() => void>();
// Só existe quando o navegador recusou gravar: a escolha vale até a página fechar.
let unsavedMode: ThemeMode | null = null;

const notify = () => listeners.forEach((listener) => listener());

export function getThemeMode(): ThemeMode {
  if (unsavedMode) return unsavedMode;
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    return THEME_MODES.find((mode) => mode === stored) || DEFAULT_THEME_MODE;
  } catch {
    return DEFAULT_THEME_MODE;
  }
}

export const getServerThemeMode = () => DEFAULT_THEME_MODE;

function applyThemeMode() {
  const mode = getThemeMode();
  let isDark = mode === "dark";
  if (mode === "system") isDark = window.matchMedia(DARK_QUERY).matches;
  const root = document.documentElement;
  root.classList.toggle("dark", isDark);
  root.style.colorScheme = isDark ? "dark" : "light";
}

export function setThemeMode(mode: ThemeMode) {
  unsavedMode = null;
  try {
    window.localStorage.setItem(THEME_KEY, mode);
  } catch {
    unsavedMode = mode;
  }
  applyThemeMode();
  notify();
}

function handleStorage({ key }: StorageEvent) {
  // key null: outra aba chamou localStorage.clear().
  if (key !== THEME_KEY && key !== null) return;
  unsavedMode = null;
  applyThemeMode();
  notify();
}

export function subscribeThemeMode(listener: () => void) {
  const systemTheme = window.matchMedia(DARK_QUERY);
  if (listeners.size === 0) {
    window.addEventListener("storage", handleStorage);
    systemTheme.addEventListener("change", applyThemeMode);
    // O script do head pode não ter rodado: CSP, ou notFound() do Next.js aberto direto.
    applyThemeMode();
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    window.removeEventListener("storage", handleStorage);
    systemTheme.removeEventListener("change", applyThemeMode);
  };
}
