"use client";

// ui-registry: form-file-field v0.3.0
import { FileIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { IMAGE_TYPE_PREFIX } from "./form-file-field.constant";
import type { IFormFilePreviewProps } from "./form-file-field.interface";

export function FormFilePreview({ file }: IFormFilePreviewProps) {
  const imageRef = useRef<HTMLImageElement>(null);
  // O navegador pode não saber abrir a imagem, como HEIC no Chrome.
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    const image = imageRef.current;
    if (!image) return;
    const url = URL.createObjectURL(file);
    image.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  if (hasFailed || !file.type.startsWith(IMAGE_TYPE_PREFIX)) {
    return (
      <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
        <FileIcon aria-hidden className="size-5" />
      </span>
    );
  }
  return (
    <img
      ref={imageRef}
      alt=""
      onError={() => setHasFailed(true)}
      className="size-10 shrink-0 rounded-md bg-muted object-cover"
    />
  );
}
