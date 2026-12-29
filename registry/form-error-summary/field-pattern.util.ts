const INDEX_PATTERN = /^\d+$/;
const ANY_INDEX = "*";
const BRACKET_PATTERN = /\[["']?([^\]"']+)["']?\]/g;

// ui-registry: form-error-summary v0.6.0
// Há API que responde "items[0].name".
export const normalizeFieldName = (name: string) =>
  name.replace(BRACKET_PATTERN, ".$1").replace(/^\./, "");

const isSegmentMatch = (pattern: string, segment: string) =>
  pattern === segment || (pattern === ANY_INDEX && INDEX_PATTERN.test(segment));

const isPrefix = (pattern: readonly string[], segments: readonly string[]) =>
  segments.length <= pattern.length &&
  segments.every((segment, index) =>
    isSegmentMatch(pattern[index] || "", segment),
  );

// "items.*.name" casa com "items.3.name", e não com "items".
export function findFieldPattern(patterns: readonly string[], name: string) {
  const segments = name.split(".");
  return patterns.find((entry) => {
    const pattern = entry.split(".");
    return pattern.length === segments.length && isPrefix(pattern, segments);
  });
}

// O campo está na lista, dentro de um item dela ("items") ou por cima de um ("items.*.name").
export function isCoveredBy(patterns: readonly string[], name: string) {
  const segments = name.split(".");
  return patterns.some((entry) => {
    const pattern = entry.split(".");
    const length = Math.min(pattern.length, segments.length);
    return isPrefix(pattern.slice(0, length), segments.slice(0, length));
  });
}

// Posições que a pessoa vê, a partir de 1: "groups.0.items.2.name" dá [1, 3].
export const toPositions = (name: string) =>
  name
    .split(".")
    .filter((segment) => INDEX_PATTERN.test(segment))
    .map((segment) => Number(segment) + 1);

function toRank(patterns: readonly string[], segments: readonly string[]) {
  const index = patterns.findIndex((entry) =>
    isPrefix(entry.split("."), segments),
  );
  if (index === -1) return patterns.length;
  return index;
}

// A ordem da tela: a da lista e, dentro dela, linha por linha.
export function compareFieldNames(
  patterns: readonly string[],
  first: string,
  second: string,
) {
  const left = first.split(".");
  const right = second.split(".");
  const depth = left.findIndex((segment, index) => segment !== right[index]);
  if (depth === -1) return left.length - right.length;

  const leftSegment = left[depth] || "";
  const rightSegment = right[depth];
  if (rightSegment === undefined) return 1;
  if (INDEX_PATTERN.test(leftSegment) && INDEX_PATTERN.test(rightSegment)) {
    return Number(leftSegment) - Number(rightSegment);
  }
  return (
    toRank(patterns, left.slice(0, depth + 1)) -
    toRank(patterns, right.slice(0, depth + 1))
  );
}
