import { INDEX_PATH } from "@/constants/registry.constant";

import type { IGalleryAppProps } from "../types/gallery.interface";
import { readItemNames } from "../utils/gallery-catalog.util";
import { findItemName } from "../utils/gallery-location.util";
import { GalleryIndex } from "./gallery-index";
import { GalleryItem } from "./gallery-item";
import { GalleryLayout } from "./gallery-layout";
import { GalleryNotFound } from "./gallery-not-found";

export function GalleryApp({ pathname }: IGalleryAppProps) {
  const itemName = findItemName(pathname, readItemNames());
  const isIndex = pathname === INDEX_PATH;

  return (
    <GalleryLayout>
      {isIndex && <GalleryIndex />}
      {itemName && <GalleryItem name={itemName} />}
      {!isIndex && !itemName && <GalleryNotFound />}
    </GalleryLayout>
  );
}
