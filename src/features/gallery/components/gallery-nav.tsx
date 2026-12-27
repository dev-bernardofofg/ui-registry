import type { IGalleryNavProps } from "../types/gallery.interface";

export function GalleryNav({ categories }: IGalleryNavProps) {
  return (
    // Sem self-start, o nav estica até o fim do grid e o sticky não tem para onde andar.
    <nav
      aria-label="Itens do registry"
      className="lg:sticky lg:top-6 lg:self-start"
    >
      <ul className="flex flex-col gap-4">
        {categories.map((category) => (
          <li key={category.id}>
            <p className="mb-1 text-xs font-medium text-muted-foreground">
              {category.label}
            </p>
            <ul className="flex flex-wrap gap-1 lg:flex-col">
              {category.items.map((item) => (
                <li key={item.name}>
                  <a
                    href={`#${item.name}`}
                    className="block rounded-md border px-2 py-1.5 font-mono text-sm hover:bg-accent hover:text-accent-foreground lg:border-transparent"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </nav>
  );
}
