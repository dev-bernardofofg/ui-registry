export const CLOSE_TEXT = "Fechar";

// ui-registry: responsive-dialog v0.5.0
// Só CSS decide entre painel embaixo (celular) e dialog no centro. Trocar de componente pela largura
// desmontaria o conteúdo ao girar a tela, e o que foi digitado sumiria.
export const CONTENT_CLASS =
  "max-h-[85dvh] grid-rows-[auto_minmax(0,1fr)] max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none max-sm:border-x-0 max-sm:border-b-0 max-sm:data-[state=closed]:slide-out-to-bottom max-sm:data-[state=open]:slide-in-from-bottom";
