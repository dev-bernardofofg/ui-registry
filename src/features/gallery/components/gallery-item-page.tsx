import { type ReactNode, useEffect, useState } from "react";

import type { IGalleryItemPageProps } from "../types/gallery.interface";
import { LoadError } from "./load-error";

// O import() deixa fora do pacote inicial a página do item, que conhece o caminho de todas as demos.
async function loadPage(items: IGalleryItemPageProps["items"]) {
  try {
    const [{ GalleryItem }, { loadGalleryItem }] = await Promise.all([
      import("./gallery-item"),
      import("../utils/gallery-catalog.util"),
    ]);
    const item = await loadGalleryItem(items);
    return <GalleryItem item={item} />;
  } catch {
    return <LoadError />;
  }
}

// Sem Suspense de propósito: ele segura a página por 300 ms a cada parte que termina de carregar.
export function GalleryItemPage({ items }: IGalleryItemPageProps) {
  const [page, setPage] = useState<ReactNode>(null);

  useEffect(() => {
    loadPage(items).then(setPage);
  }, [items]);

  if (page) return page;
  return (
    <p role="status" className="text-sm text-muted-foreground">
      Carregando item...
    </p>
  );
}
