import { z } from "zod";

import { MAX_FILE_SIZE, MAX_FILES } from "./form-file-field.demo.constant";

export const fileFormSchema = z.object({
  receipt: z
    .array(
      z
        .file()
        .mime(["application/pdf", "image/png"], "Envie PDF ou PNG")
        .min(1, "Arquivo vazio")
        .max(MAX_FILE_SIZE, "Envie até 1 MB"),
    )
    .min(1, "Envie o comprovante"),
  photos: z
    .array(z.file().max(MAX_FILE_SIZE, "Envie até 1 MB"))
    .max(MAX_FILES, `Envie até ${MAX_FILES} fotos`),
});
