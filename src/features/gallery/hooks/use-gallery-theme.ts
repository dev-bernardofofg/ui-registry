import { useEffect, useState } from "react";

import { THEME_STORAGE_KEYS } from "../gallery-theme.constant";
import type { IThemePreset } from "../types/gallery.interface";
import {
  applyStoredTheme,
  readAppliedTheme,
  saveThemeChoice,
} from "../utils/gallery-theme.util";

export function useGalleryTheme() {
  const [theme, setTheme] = useState(readAppliedTheme);

  // Ao voltar, o navegador pode devolver a página congelada, com o tema de antes.
  useEffect(() => {
    const syncTheme = () => {
      applyStoredTheme(THEME_STORAGE_KEYS);
      setTheme(readAppliedTheme());
    };
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) syncTheme();
    };
    window.addEventListener("pageshow", handlePageShow);
    window.addEventListener("storage", syncTheme);
    return () => {
      window.removeEventListener("pageshow", handlePageShow);
      window.removeEventListener("storage", syncTheme);
    };
  }, []);

  const changePreset = (preset: IThemePreset) => {
    document.documentElement.dataset.preset = preset.id;
    saveThemeChoice("preset", preset.id);
    setTheme(readAppliedTheme());
  };

  // A classe vai no <html> porque a lista do Select abre em portal, fora da página.
  const changeDark = (isDark: boolean) => {
    document.documentElement.classList.toggle("dark", isDark);
    saveThemeChoice("mode", isDark ? "dark" : "light");
    setTheme(readAppliedTheme());
  };

  return { ...theme, changePreset, changeDark };
}
