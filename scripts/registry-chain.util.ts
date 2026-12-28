import { REGISTRY_SOURCE } from "../src/constants/registry.constant.ts";
import type { IRegistryItem } from "../src/types/registry.interface.ts";
import { MAX_CHAIN_LEVELS } from "./registry.constant.ts";

export function readOwnDependencies(item: IRegistryItem) {
  const names: string[] = [];
  for (const dependency of item.registryDependencies || []) {
    if (!dependency.startsWith(`${REGISTRY_SOURCE}/`)) continue;
    const [name = ""] = dependency.slice(REGISTRY_SOURCE.length + 1).split("#");
    names.push(name);
  }
  return names;
}

// O item e tudo daqui que a instalação dele traz, em todos os níveis.
export function toItemChain(item: IRegistryItem, items: IRegistryItem[]) {
  const chain = [item];
  // O array cresce durante o laço: é assim que ele chega aos níveis de baixo.
  for (const entry of chain) {
    for (const name of readOwnDependencies(entry)) {
      const dependency = items.find((candidate) => candidate.name === name);
      if (dependency && !chain.includes(dependency)) chain.push(dependency);
    }
  }
  return chain;
}

function findBadPath(
  item: IRegistryItem,
  items: IRegistryItem[],
  parents: string[],
): string[] {
  const path = [...parents, item.name];
  if (parents.includes(item.name) || path.length > MAX_CHAIN_LEVELS) {
    return path;
  }
  for (const name of readOwnDependencies(item)) {
    const dependency = items.find((candidate) => candidate.name === name);
    if (!dependency) continue;
    const badPath = findBadPath(dependency, items, path);
    if (badPath.length > 0) return badPath;
  }
  return [];
}

export function findChainErrors(items: IRegistryItem[]) {
  const errors: string[] = [];
  for (const item of items) {
    for (const name of readOwnDependencies(item)) {
      if (items.some((candidate) => candidate.name === name)) continue;
      errors.push(
        `${item.name}: a dependência "./${name}" não existe em registry/. Confira o nome em registryDependencies.`,
      );
    }

    const badPath = findBadPath(item, items, []);
    if (badPath.length === 0) continue;
    const route = badPath.join(" > ");
    if (new Set(badPath).size < badPath.length) {
      errors.push(
        `${item.name}: dependência em ciclo: ${route}. Tire uma delas.`,
      );
    } else {
      errors.push(
        `${item.name}: mais de ${MAX_CHAIN_LEVELS} níveis de dependência: ${route}. Dependa direto do que usa.`,
      );
    }
  }
  return errors;
}
