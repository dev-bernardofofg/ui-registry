"use client";

// ui-registry: download-file v0.4.0
import { useCallback, useRef, useState } from "react";

import { type ApiError, toApiError } from "@/lib/api-client.error";
import { isAbortError } from "@/lib/api-client.util";
import { downloadFile } from "@/lib/download-file";
import type {
  IDownloadFileInput,
  IUseDownloadFileResult,
} from "@/lib/download-file.interface";

export function useDownloadFile(): IUseDownloadFileResult {
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  // O segundo clique pode chegar antes de o React atualizar isDownloading.
  const isRunningRef = useRef(false);

  const download = useCallback(async (input: IDownloadFileInput) => {
    if (isRunningRef.current) return false;
    isRunningRef.current = true;
    setIsDownloading(true);
    setError(null);

    let isSaved = true;
    try {
      await downloadFile(input);
    } catch (cause) {
      isSaved = false;
      if (!isAbortError(cause)) setError(toApiError(cause));
    }
    isRunningRef.current = false;
    setIsDownloading(false);
    return isSaved;
  }, []);

  return { download, isDownloading, error };
}
