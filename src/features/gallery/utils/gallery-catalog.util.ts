import { lazy } from "react";

import type { IRegistry, IRegistryItem } from "@/types/registry.interface";

import registryJson from "../../../../registry.json";
import { DemoLoadError } from "../components/demo-load-error";
import { toGalleryCategories, toGalleryItem } from "../gallery.mapper";
import type { IDemoModule } from "../types/gallery.interface";

export function readRegistryItems() {
  const registry: IRegistry = registryJson;
  return registry.items;
}

export const readItemNames = () => readRegistryItems().map(({ name }) => name);

export const readGalleryCategories = () =>
  toGalleryCategories(readRegistryItems());

async function loadSourceFiles(item: IRegistryItem) {
  const sources = import.meta.glob<string>(
    ["/registry/**/*.{ts,tsx}", "!**/*.test.ts"],
    { query: "?raw", import: "default" },
  );
  try {
    return await Promise.all(
      item.files.map(async ({ path }) => {
        const content = await sources[`/${path}`]?.();
        return {
          name: path.slice(path.lastIndexOf("/") + 1),
          content: content || "",
        };
      }),
    );
  } catch {
    return null;
  }
}

function toLazyDemo(name: string) {
  const demos = import.meta.glob<IDemoModule>("/src/demos/*.demo.tsx");
  const loadDemo = demos[`/src/demos/${name}.demo.tsx`];
  if (!loadDemo) throw new Error(`Falta a demo de ${name}.`);

  return lazy(async () => {
    try {
      const { Demo } = await loadDemo();
      return { default: Demo };
    } catch {
      return { default: DemoLoadError };
    }
  });
}

export function readGalleryItem(name: string) {
  const registryItems = readRegistryItems();
  const item = registryItems.find((entry) => entry.name === name);
  if (!item) throw new Error(`O item ${name} não existe no registry.`);

  return toGalleryItem({
    item,
    registryItems,
    sourceFiles: loadSourceFiles(item),
    Demo: toLazyDemo(name),
  });
}
