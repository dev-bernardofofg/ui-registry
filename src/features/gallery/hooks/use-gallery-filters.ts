import { useEffect, useState } from "react";

import type { IGalleryFilters } from "../types/gallery.interface";
import { readFilters, saveFilters } from "../utils/gallery-filters.util";

export function useGalleryFilters() {
  const [filters, setFilters] = useState(readFilters);

  // "Pular para o conteúdo" cria uma entrada no histórico: voltar troca a URL sem recarregar.
  useEffect(() => {
    const syncFilters = () => setFilters(readFilters());
    window.addEventListener("popstate", syncFilters);
    return () => window.removeEventListener("popstate", syncFilters);
  }, []);

  const changeFilters = (nextFilters: IGalleryFilters) => {
    setFilters(nextFilters);
    saveFilters(nextFilters);
  };

  return { filters, changeFilters };
}
