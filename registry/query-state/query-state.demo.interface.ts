export interface IClient {
  id: number;
  name: string;
}

export interface IClientPage {
  items: IClient[];
  total: number;
}

// O que a API simulada responde, na ordem das chamadas. A última se repete.
export type FakeAnswer = IClient[] | "erro";

export interface IClientsCardProps {
  id: string;
  answers: FakeAnswer[];
}
