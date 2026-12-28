import type { QueryErrorSource } from "@/lib/query-client.interface";

export interface IRequestCardProps {
  status: number;
}

export interface IErrorEntry {
  id: number;
  source: QueryErrorSource;
  message: string;
}
