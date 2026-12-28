import type { ThemeMode } from "./theme-mode.interface";

// ui-registry: theme-toggle v0.4.0
// A mesma chave e os mesmos valores do next-themes: trocar um pelo outro mantém a escolha da pessoa.
export const THEME_KEY = "theme";
export const DARK_QUERY = "(prefers-color-scheme: dark)";
export const DEFAULT_THEME_MODE: ThemeMode = "system";
export const THEME_MODES: ThemeMode[] = ["light", "dark", "system"];

// Vai no <head>, antes do CSS. Sem depender do React, "sistema" reage mesmo em tela sem o botão.
export const THEME_SCRIPT = `(function(){var q=matchMedia("(prefers-color-scheme: dark)"),r=document.documentElement;function a(){var t=null;try{t=localStorage.getItem("theme")}catch(e){}var d=t==="dark"||(t!=="light"&&q.matches);r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light"}a();q.addEventListener("change",a);addEventListener("storage",a)})()`;
