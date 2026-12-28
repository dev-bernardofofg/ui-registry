import { fakeRequest } from "@/demos/demo-api.util";

import type { IDownloadCardProps } from "./download-file.demo.interface";

const DEMO_DELAY_MS = 400;
const CSV = "cliente;valor\nAna;10,50\n";
const ERROR_BODY = { message: "Nenhum lançamento neste período." };

const answer = (response: Response) =>
  fakeRequest({ data: response, delayMs: DEMO_DELAY_MS });

// O formato em que o axios lança o erro com responseType: "blob".
const toAxiosBlobError = () =>
  Object.assign(new Error("Request failed with status code 422"), {
    isAxiosError: true,
    response: { status: 422, data: new Blob([JSON.stringify(ERROR_BODY)]) },
  });

export const DOWNLOAD_CARDS: IDownloadCardProps[] = [
  {
    title: "Nome com acento, do Content-Disposition",
    label: "Baixar extrato",
    input: {
      fallbackName: "extrato.csv",
      request: () =>
        answer(
          new Response(CSV, {
            headers: {
              "Content-Disposition":
                "attachment; filename=\"extrato.csv\"; filename*=UTF-8''extrato%20de%20mar%C3%A7o.csv",
            },
          }),
        ),
    },
  },
  {
    title: "Sem nome na resposta",
    label: "Baixar planilha",
    input: {
      fallbackName: "planilha.csv",
      request: () => answer(new Response(CSV)),
    },
  },
  {
    title: "Erro em JSON, com fetch",
    label: "Baixar com erro",
    input: {
      fallbackName: "extrato.csv",
      request: () => answer(Response.json(ERROR_BODY, { status: 422 })),
    },
  },
  {
    title: "Erro em JSON dentro do blob do axios",
    label: "Baixar com erro do axios",
    input: {
      fallbackName: "extrato.csv",
      request: () =>
        fakeRequest({
          data: new Response(),
          delayMs: DEMO_DELAY_MS,
          error: toAxiosBlobError(),
        }),
    },
  },
];
