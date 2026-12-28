import type { IDownloadFileInput } from "@/lib/download-file.interface";

export interface IDownloadCardProps {
  title: string;
  label: string;
  input: IDownloadFileInput;
}
