import {
  NEUTRAL_PRESET,
  THEME_PRESETS,
  THEME_STORAGE_KEYS,
} from "../gallery-theme.constant.ts";
import type {
  IGalleryTheme,
  IThemeStorageKeys,
} from "../types/gallery.interface";

// Também vai como texto para o <head> de cada HTML: não pode usar nada de fora dela.
export function applyStoredTheme(keys: IThemeStorageKeys) {
  const root = document.documentElement;
  let preset: string | null = null;
  let mode: string | null = null;
  try {
    preset = localStorage.getItem(keys.preset);
    mode = localStorage.getItem(keys.mode);
  } catch {
    // Armazenamento bloqueado: fica o tema padrão.
  }
  let isDark = matchMedia("(prefers-color-scheme: dark)").matches;
  if (mode === "dark" || mode === "light") isDark = mode === "dark";
  root.dataset.preset = preset || "";
  root.classList.toggle("dark", isDark);
}

export function readAppliedTheme(): IGalleryTheme {
  const { dataset, classList } = document.documentElement;
  const preset =
    THEME_PRESETS.find((option) => option.id === dataset.preset) ||
    NEUTRAL_PRESET;
  return { preset, isDark: classList.contains("dark") };
}

export function saveThemeChoice(key: keyof IThemeStorageKeys, value: string) {
  try {
    localStorage.setItem(THEME_STORAGE_KEYS[key], value);
  } catch {
    // Armazenamento bloqueado: a escolha vale só nesta página.
  }
}
