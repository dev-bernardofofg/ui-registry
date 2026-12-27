import { useState } from "react";

import { readGalleryCategories } from "../utils/gallery-catalog.util";
import { GalleryCard } from "./gallery-card";

export function GalleryIndex() {
  const [categories] = useState(readGalleryCategories);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          Itens do registry
        </h1>
        <p className="max-w-prose text-sm leading-relaxed">
          Abra um item, copie a instrução e cole no agente do seu projeto.
        </p>
      </div>

      {categories.map((category) => (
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
              <GalleryCard key={card.name} card={card} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
