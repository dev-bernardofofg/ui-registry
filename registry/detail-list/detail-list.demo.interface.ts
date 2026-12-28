export interface IDemoCustomer {
  name: string;
  document: string;
  balance: number | null;
  acceptsEmail: boolean;
  createdAt: string;
  nickname: string | null;
  notes: string;
  integrationKey: string;
}
