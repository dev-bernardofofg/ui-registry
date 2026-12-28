import { ApiError, toApiError } from "@/lib/api-client.error";
import {
  isAbortError,
  isRecord,
  readBody,
  readBodyMessage,
} from "@/lib/api-client.util";

import {
  EMPTY_FILE_MESSAGE,
  NOT_A_BLOB_MESSAGE,
  NOT_A_FILE_MESSAGE,
} from "./download-file.constant";
import type {
  IDownloadedFile,
  IDownloadFileInput,
} from "./download-file.interface";
import {
  isFileOfType,
  readDisposition,
  readFileName,
  saveBlob,
} from "./download-file.util";

// ui-registry: download-file v0.5.0
async function readBlobBody(blob: Blob): Promise<unknown> {
  const text = await blob.text();
  try {
    return JSON.parse(text);
  } catch {
    // Página em HTML: o texto basta.
    return text;
  }
}

// Com responseType: "blob", o axios entrega também o JSON do erro como arquivo.
async function toDownloadError(error: unknown) {
  if (isAbortError(error)) return error;
  if (!isRecord(error) || !isRecord(error.response)) return toApiError(error);
  const { data, status } = error.response;
  if (!(data instanceof Blob)) return toApiError(error);

  const body = await readBlobBody(data);
  return toApiError({
    config: error.config,
    response: { status, data: body },
  });
}

async function requestFile({
  request,
}: IDownloadFileInput): Promise<IDownloadedFile> {
  const response = await request();
  if (!(response instanceof Response)) {
    const { status, data, headers } = response;
    // O tipo do axios aceita qualquer coisa em data.
    if (!(data instanceof Blob)) {
      throw new ApiError({ status, message: NOT_A_BLOB_MESSAGE, body: data });
    }
    return { status, blob: data, disposition: readDisposition(headers) };
  }

  const { ok, status, url, headers } = response;
  if (!ok) {
    const data = await readBody(response);
    throw toApiError({ config: { url }, response: { status, data } });
  }
  const blob = await response.blob();
  return { status, blob, disposition: readDisposition(headers) };
}

export async function downloadFile(input: IDownloadFileInput) {
  let file: IDownloadedFile;
  try {
    file = await requestFile(input);
  } catch (error) {
    throw await toDownloadError(error);
  }
  const { blob, status, disposition } = file;
  if (blob.size === 0) {
    throw new ApiError({ status, message: EMPTY_FILE_MESSAGE });
  }
  const fileName = readFileName(disposition) || input.fallbackName;
  if (!isFileOfType(file, fileName)) {
    const body = await readBlobBody(blob);
    const message = readBodyMessage(body) || NOT_A_FILE_MESSAGE;
    throw new ApiError({ status, message, body });
  }
  saveBlob(blob, fileName);
}
