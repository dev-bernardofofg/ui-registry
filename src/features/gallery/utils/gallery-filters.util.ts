import { FILTER_PARAMS } from "../gallery.constant";
import type { IGalleryFilters } from "../types/gallery.interface";

export function readFilters(): IGalleryFilters {
  const params = new URLSearchParams(window.location.search);
  return {
    search: params.get(FILTER_PARAMS.search) || "",
    categoryId: params.get(FILTER_PARAMS.category) || "",
  };
}

// replaceState: com pushState, cada letra digitada viraria uma entrada no histórico.
export function saveFilters({ search, categoryId }: IGalleryFilters) {
  const url = new URL(window.location.href);
  url.searchParams.delete(FILTER_PARAMS.search);
  url.searchParams.delete(FILTER_PARAMS.category);
  if (search.trim()) url.searchParams.set(FILTER_PARAMS.search, search.trim());
  if (categoryId) url.searchParams.set(FILTER_PARAMS.category, categoryId);
  window.history.replaceState(window.history.state, "", url);
}
