import { INDEX_PATH } from "@/constants/registry.constant";

export function GalleryNotFound() {
  return (
    <div className="flex flex-col items-start gap-3">
      <h1 className="text-2xl font-semibold tracking-tight">
        Página não encontrada
      </h1>
      <p className="max-w-prose text-sm leading-relaxed">
        Este endereço não existe. Se você procurava um item, ele pode ter mudado
        de nome.
      </p>
      <a
        href={INDEX_PATH}
        className="rounded-sm text-sm underline underline-offset-4"
      >
        Ver todos os itens
      </a>
    </div>
  );
}
