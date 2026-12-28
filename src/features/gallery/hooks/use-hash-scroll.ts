import { useEffect } from "react";

// O navegador procura a âncora antes de o React montar a página.
export function useHashScroll() {
  useEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);
}
