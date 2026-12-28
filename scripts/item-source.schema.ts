import { z } from "zod";

import { CATEGORY_LABELS } from "../src/constants/registry.constant.ts";
import {
  DESCRIPTION_LENGTH,
  ITEM_NAME_PATTERN,
  ROUTER_FRAMEWORK,
  TARGET_DIRECTORIES,
  USE_WHEN_MAX_LENGTH,
} from "./registry.constant.ts";
import { hasDocsSections } from "./item-docs.util.ts";

const text = z.string().trim().min(1, "não pode ser vazio");

export const itemSourceSchema = z.strictObject({
  name: z.string().regex(ITEM_NAME_PATTERN, "use kebab-case em inglês"),
  type: z.enum([
    "registry:component",
    "registry:lib",
    "registry:hook",
    "registry:block",
  ]),
  title: text,
  description: z
    .string()
    .min(
      DESCRIPTION_LENGTH.min,
      `use de ${DESCRIPTION_LENGTH.min} a ${DESCRIPTION_LENGTH.max} caracteres`,
    )
    .max(
      DESCRIPTION_LENGTH.max,
      `use até ${DESCRIPTION_LENGTH.max} caracteres: o detalhe vai em docs`,
    ),
  categories: z.tuple([z.enum(Object.keys(CATEGORY_LABELS))]),
  dependencies: z.array(text).optional(),
  registryDependencies: z.array(text).optional(),
  files: z
    .array(
      z
        .string()
        .refine(
          (target) =>
            Object.keys(TARGET_DIRECTORIES).some((alias) =>
              target.startsWith(alias),
            ),
          `o target começa com ${Object.keys(TARGET_DIRECTORIES).join(", ")}`,
        ),
    )
    .min(1, "liste ao menos um arquivo"),
  // Só para a checagem: não vai para o registry.json.
  liveProps: z.record(text, text).optional(),
  docs: z
    .array(text)
    .refine(
      hasDocsSections,
      "faltam parágrafos: **Uso:**, **Props:** (ou **Funções:**) e **Regras:**",
    ),
  meta: z.strictObject({
    useWhen: text.max(
      USE_WHEN_MAX_LENGTH,
      `use até ${USE_WHEN_MAX_LENGTH} caracteres`,
    ),
    requirements: text,
    // Item que só existe com um roteador. Sem isto, ele diz servir também no Next.js, e a prova roda.
    framework: z.literal(ROUTER_FRAMEWORK).optional(),
    setup: text
      .startsWith("npm install ", 'comece com "npm install"')
      .optional(),
    notes: z.array(text).optional(),
  }),
});
