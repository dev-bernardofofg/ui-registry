import type { IRegistry } from "@/types/registry.interface";

import registryJson from "../../../../registry.json";
import { toGalleryCategories } from "../gallery.mapper";
import type { IDemoModule } from "../types/gallery.interface";

export function readGalleryCategories() {
  const registry: IRegistry = registryJson;
  const sources = import.meta.glob<string>("/registry/**/*.{ts,tsx}", {
    query: "?raw",
    import: "default",
    eager: true,
  });
  const demos = import.meta.glob<IDemoModule>("/src/demos/*.demo.tsx", {
    eager: true,
  });
  const pageUrl = window.location.origin + window.location.pathname;

  return toGalleryCategories(
    registry.items.map((item) => ({
      item,
      registryItems: registry.items,
      pageUrl,
      sources,
      demos,
    })),
  );
}
