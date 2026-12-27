import { MoonIcon, SunIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import { THEME_PRESETS } from "../gallery-theme.constant";
import { toThemeCss } from "../gallery-theme.mapper";
import type { IThemeControlsProps } from "../types/gallery.interface";
import { CopyButton } from "./copy-button";

export function ThemeControls({
  preset,
  isDark,
  onPresetChange,
  onDarkChange,
}: IThemeControlsProps) {
  // O Radix manda "" ao clicar na opção já marcada: nenhum preset casa e nada muda.
  const handlePresetChange = (id: string) => {
    const nextPreset = THEME_PRESETS.find((option) => option.id === id);
    if (nextPreset) onPresetChange(nextPreset);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        aria-label="Cores"
        value={preset.id}
        onValueChange={handlePresetChange}
      >
        {THEME_PRESETS.map((option) => (
          <ToggleGroupItem
            key={option.id}
            value={option.id}
            className="px-3 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
          >
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onDarkChange(!isDark)}
      >
        {isDark ? <SunIcon aria-hidden /> : <MoonIcon aria-hidden />}
        {isDark ? "Usar tema claro" : "Usar tema escuro"}
      </Button>
      <CopyButton
        text={toThemeCss(preset)}
        label="Copiar variáveis"
        context={`do tema ${preset.label}`}
      />
    </div>
  );
}
