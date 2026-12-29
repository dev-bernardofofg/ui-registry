"use client";

// ui-registry: form-combobox-field v0.6.0
import { useState } from "react";

import type { IHighlightedOptionInput } from "./form-combobox-field.interface";

// O cmdk perde o destaque quando várias opções saem com a lista aberta, e Enter não faria nada.
export function useHighlightedOption({
  options,
  visibleOptions,
  isOpen,
}: IHighlightedOptionInput) {
  const [highlighted, setHighlighted] = useState("");
  const [checkedOptions, setCheckedOptions] = useState(options);

  // Só quando a lista muda: na busca, quem destaca a primeira é o cmdk.
  if (isOpen && options !== checkedOptions) {
    setCheckedOptions(options);
    const enabled = visibleOptions.filter((option) => !option.disabled);
    const isListed = enabled.some((option) => option.value === highlighted);
    if (highlighted && !isListed) setHighlighted(enabled[0]?.value || "");
  }

  return [highlighted, setHighlighted] as const;
}
