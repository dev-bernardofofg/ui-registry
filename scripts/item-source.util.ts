import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";

import { itemSourceSchema } from "./item-source.schema.ts";
import { ITEM_FILE, REGISTRY_DIRECTORY } from "./registry.constant.ts";
import type { IItemSources } from "./registry.interface.ts";

export async function readItemSources(): Promise<IItemSources> {
  const sources: IItemSources = { items: [], errors: [] };
  const directories = await readdir(REGISTRY_DIRECTORY);

  for (const directory of directories.sort()) {
    const filePath = `${REGISTRY_DIRECTORY}/${directory}/${ITEM_FILE}`;
    if (!existsSync(filePath)) {
      sources.errors.push(`${directory}: falta o arquivo ${filePath}.`);
      continue;
    }

    let content: unknown;
    try {
      content = JSON.parse(await readFile(filePath, "utf8"));
    } catch (error) {
      sources.errors.push(
        `${directory}: ${filePath} não é JSON válido. ${error}`,
      );
      continue;
    }

    const result = itemSourceSchema.safeParse(content);
    if (!result.success) {
      for (const { path, message } of result.error.issues) {
        sources.errors.push(
          `${directory}: em ${filePath}, "${path.join(".")}": ${message}.`,
        );
      }
      continue;
    }
    if (result.data.name !== directory) {
      sources.errors.push(
        `${directory}: em ${filePath}, "name" é "${result.data.name}". Use o nome da pasta.`,
      );
    }
    sources.items.push(result.data);
  }
  return sources;
}
