import type { ApiError } from "@/lib/api-client.error";

// ui-registry: download-file v0.5.0
// A resposta do axios com responseType: "blob".
export interface IBlobResponse {
  status: number;
  data: Blob;
  headers: unknown;
}

export interface IDownloadFileInput {
  request: () => Promise<Response | IBlobResponse>;
  fallbackName: string;
}

export interface IDownloadedFile {
  status: number;
  blob: Blob;
  disposition: string;
}

export interface IUseDownloadFileResult {
  download: (input: IDownloadFileInput) => Promise<boolean>;
  isDownloading: boolean;
  error: ApiError | null;
}
