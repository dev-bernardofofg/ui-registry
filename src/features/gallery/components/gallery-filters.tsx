import { useId } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import { ALL_CATEGORIES } from "../gallery.constant";
import type { IGalleryFiltersProps } from "../types/gallery.interface";

export function GalleryFilters({
  filters,
  categories,
  searchRef,
  onChange,
}: IGalleryFiltersProps) {
  const searchId = useId();
  const activeCategory = categories.find(({ id }) => id === filters.categoryId);

  // O Radix manda "" ao clicar na opção já marcada: nada muda.
  const handleCategoryChange = (value: string) => {
    if (!value) return;
    const categoryId = value === ALL_CATEGORIES ? "" : value;
    onChange({ search: filters.search, categoryId });
  };

  return (
    <search className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor={searchId}>Buscar item</Label>
        <Input
          ref={searchRef}
          id={searchId}
          type="search"
          autoComplete="off"
          spellCheck={false}
          placeholder="Nome, uso ou categoria"
          value={filters.search}
          onChange={(event) =>
            onChange({
              search: event.target.value,
              categoryId: filters.categoryId,
            })
          }
        />
      </div>
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        spacing={2}
        aria-label="Categoria"
        className="flex-wrap"
        value={activeCategory?.id || ALL_CATEGORIES}
        onValueChange={handleCategoryChange}
      >
        {[{ id: ALL_CATEGORIES, label: "Todas" }, ...categories].map(
          ({ id, label }) => (
            <ToggleGroupItem
              key={id}
              value={id}
              className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
            >
              {label}
            </ToggleGroupItem>
          ),
        )}
      </ToggleGroup>
    </search>
  );
}
