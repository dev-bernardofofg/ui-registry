import type { IRegistryItem } from "@/types/registry.interface";

import { toGalleryItem } from "../gallery.mapper";
import type { IDemoModule } from "../types/gallery.interface";

async function loadSourceFiles(item: IRegistryItem) {
  const sources = import.meta.glob<string>(
    [
      "/registry/*/*.{ts,tsx}",
      "!**/*.demo.*",
      "!**/*.demo.tsx",
      "!**/*.test.ts",
      "!**/*.e2e.ts",
    ],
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

async function loadDemo(name: string) {
  const demos = import.meta.glob<IDemoModule>("/registry/*/*.demo.tsx");
  const load = demos[`/registry/${name}/${name}.demo.tsx`];
  if (!load) throw new Error(`Falta a demo de ${name}.`);
  const { Demo } = await load();
  return Demo;
}

export async function loadGalleryItem([
  item,
  ...dependencies
]: IRegistryItem[]) {
  if (!item) throw new Error("A página não tem os dados do item.");

  const sourceFiles = loadSourceFiles(item);
  const Demo = await loadDemo(item.name);

  return toGalleryItem({
    chain: [item, ...dependencies],
    sourceFiles,
    Demo,
  });
}
