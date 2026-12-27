import { INDEX_PATH, ITEM_PATH_PREFIX } from "@/constants/registry.constant";

export const toItemPath = (name: string) => `${ITEM_PATH_PREFIX}${name}`;

export function findItemName(pathname: string, itemNames: string[]) {
  const path = pathname.replace(/\/$/, "");
  return itemNames.find((name) => toItemPath(name) === path);
}

// Links copiados até a v0.2.0 apontam para /#<item>.
export function redirectLegacyLink(itemNames: string[]) {
  const { pathname, hash } = window.location;
  if (pathname !== INDEX_PATH) return false;

  const name = itemNames.find((itemName) => hash === `#${itemName}`);
  if (!name) return false;

  window.location.replace(toItemPath(name));
  return true;
}
