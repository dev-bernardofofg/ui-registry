import { useMemo, useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  const { history } = window;
  const { pushState, replaceState } = history;
  history.pushState = (...args) => {
    pushState.apply(history, args);
    onChange();
  };
  history.replaceState = (...args) => {
    replaceState.apply(history, args);
    onChange();
  };
  window.addEventListener("popstate", onChange);
  return () => {
    Object.assign(history, { pushState, replaceState });
    window.removeEventListener("popstate", onChange);
  };
}

const readSearch = () => window.location.search;
const readServerSearch = () => "";

// Faz o papel do useSearchParams do Next.js, que relê a URL a cada pushState e replaceState.
export function useDemoSearchParams() {
  const search = useSyncExternalStore(subscribe, readSearch, readServerSearch);
  return useMemo(() => new URLSearchParams(search), [search]);
}
