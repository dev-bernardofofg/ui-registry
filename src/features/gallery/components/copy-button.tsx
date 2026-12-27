import { CheckIcon, CopyIcon, TriangleAlertIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

import { COPY_STATUS_MESSAGES } from "../gallery.constant";
import { useCopy } from "../hooks/use-copy";
import type { ICopyButtonProps } from "../types/gallery.interface";

export function CopyButton({
  text,
  label,
  context,
  variant = "outline",
}: ICopyButtonProps) {
  const { status, copy } = useCopy(text);

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <Button type="button" variant={variant} size="sm" onClick={copy}>
        {status === "idle" && <CopyIcon aria-hidden />}
        {status === "copied" && <CheckIcon aria-hidden />}
        {status === "failed" && <TriangleAlertIcon aria-hidden />}
        <span>
          {label}
          {context && <span className="sr-only"> {context}</span>}
        </span>
      </Button>
      <span role="status" className="text-sm text-muted-foreground">
        {COPY_STATUS_MESSAGES[status]}
      </span>
    </span>
  );
}
