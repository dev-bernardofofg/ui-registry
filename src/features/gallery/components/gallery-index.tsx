import { useRef } from "react";

import { Button } from "@/components/ui/button";

import { useGalleryFilters } from "../hooks/use-gallery-filters";
import { useHashScroll } from "../hooks/use-hash-scroll";
import type { IGalleryIndexProps } from "../types/gallery.interface";
import { searchCategories } from "../utils/gallery-search.util";
import { CopyButton } from "./copy-button";
import { GalleryCard } from "./gallery-card";
import { GalleryFilters } from "./gallery-filters";
import { TextBlock } from "./text-block";

export function GalleryIndex({ agentRequest, categories }: IGalleryIndexProps) {
  useHashScroll();
  const { filters, changeFilters } = useGalleryFilters();
  const searchRef = useRef<HTMLInputElement>(null);

  // Categoria desconhecida na URL não filtra nada.
  const activeCategory = categories.find(({ id }) => id === filters.categoryId);
  const visibleCategories = searchCategories(
    activeCategory ? [activeCategory] : categories,
    filters.search,
  );
  const count = visibleCategories.flatMap(({ items }) => items).length;

  // O botão some junto com o estado vazio: sem mover o foco, ele se perderia.
  const clearFilters = () => {
    changeFilters({ search: "", categoryId: "" });
    searchRef.current?.focus();
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          Itens do registry
        </h1>
        <p className="max-w-prose text-sm leading-relaxed">
          Cole esta frase no agente do seu projeto. Para um item só, abra o item
          e copie a instrução dele.
        </p>
        <TextBlock text={agentRequest} label="Frase para o agente" isWrapped />
        <CopyButton text={agentRequest} label="Copiar frase" />
      </div>

      <div className="flex flex-col gap-4">
        <GalleryFilters
          filters={filters}
          categories={categories}
          searchRef={searchRef}
          onChange={changeFilters}
        />
        <p role="status" className="text-sm text-muted-foreground">
          {count === 0 && "Nenhum item encontrado"}
          {count === 1 && "1 item"}
          {count > 1 && `${count} itens`}
        </p>
      </div>

      {count === 0 && (
        <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed p-6">
          <p className="text-sm leading-relaxed">
            Nada combina com a busca e a categoria escolhidas.
          </p>
          <Button type="button" variant="outline" onClick={clearFilters}>
            Limpar busca e filtro
          </Button>
        </div>
      )}

      {visibleCategories.map((category) => (
        <section
          key={category.id}
          aria-labelledby={`categoria-${category.id}`}
          className="flex flex-col gap-4"
        >
          <h2
            id={`categoria-${category.id}`}
            className="text-lg font-semibold tracking-tight"
          >
            {category.label}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {category.items.map((card) => (
              <GalleryCard
                key={card.name}
                card={card}
                search={filters.search}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
