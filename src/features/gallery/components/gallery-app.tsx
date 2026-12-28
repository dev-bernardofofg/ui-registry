import { INDEX_PATH } from "@/constants/registry.constant";

import type { IGalleryAppProps } from "../types/gallery.interface";
import { GalleryIndex } from "./gallery-index";
import { GalleryItemPage } from "./gallery-item-page";
import { GalleryLayout } from "./gallery-layout";
import { GalleryNotFound } from "./gallery-not-found";

export function GalleryApp({ pathname, data }: IGalleryAppProps) {
  const isIndex = pathname === INDEX_PATH;
  const isItem = !isIndex && data.items.length > 0;

  return (
    <GalleryLayout>
      {isIndex && (
        <GalleryIndex
          agentRequest={data.agentRequest}
          categories={data.categories}
        />
      )}
      {isItem && <GalleryItemPage items={data.items} />}
      {!isIndex && !isItem && <GalleryNotFound />}
    </GalleryLayout>
  );
}
