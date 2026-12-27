import type { IGalleryCardProps } from "../types/gallery.interface";
import { toItemPath } from "../utils/gallery-location.util";
import { toCardDescription } from "../utils/gallery-search.util";
import { InlineCodeText } from "./inline-code-text";

export function GalleryCard({ card, search }: IGalleryCardProps) {
  return (
    <li className="relative flex min-w-0 flex-col gap-2 rounded-lg border bg-card p-4 text-card-foreground hover:border-input">
      <h3 className="font-mono font-semibold">
        {/* O ::after estica o link: o cartão inteiro abre o item. */}
        <a
          href={toItemPath(card.name)}
          className="rounded-lg underline-offset-4 after:absolute after:inset-0 after:rounded-lg hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
        >
          {card.name}
        </a>
      </h3>
      <p className="text-sm leading-relaxed text-muted-foreground">
        <InlineCodeText text={toCardDescription(card, search)} />
      </p>
    </li>
  );
}
