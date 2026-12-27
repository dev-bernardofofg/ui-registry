import { useEffect, useState } from "react";

import { NEUTRAL_PRESET } from "../gallery-theme.constant";

export function useGalleryTheme() {
  const [preset, setPreset] = useState(NEUTRAL_PRESET);
  const [isDark, setIsDark] = useState(
    () => window.matchMedia("(prefers-color-scheme: dark)").matches,
  );

  // A classe vai no <html> porque a lista do Select abre em portal, fora da página.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  return { preset, setPreset, isDark, setIsDark };
}
