import { useEffect, useRef, useState } from "react";

import { COPY_FEEDBACK_MS } from "../gallery.constant";
import type { CopyStatus } from "../types/gallery.interface";

export function useCopy(text: string) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const copy = async () => {
    window.clearTimeout(timerRef.current);
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
      timerRef.current = window.setTimeout(
        () => setStatus("idle"),
        COPY_FEEDBACK_MS,
      );
    } catch {
      setStatus("failed");
    }
  };

  return { status, copy };
}
