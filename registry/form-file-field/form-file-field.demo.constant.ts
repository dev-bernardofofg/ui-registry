export const MAX_FILE_SIZE = 1024 * 1024;
export const MAX_FILES = 3;

// Um quadrado com degradê, para a demo não usar a rede.
export const CURRENT_IMAGE_URL =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='15' r='7' fill='gray'/%3E%3Cpath d='M6 38a14 14 0 0 1 28 0' fill='gray'/%3E%3C/svg%3E";

export const FILE_FORM_DEFAULTS: Record<"receipt" | "photos", File[]> = {
  receipt: [],
  photos: [],
};

export const FILE_FIELD_DEFAULTS: Record<
  "avatar" | "invalid" | "partial" | "disabled",
  File[]
> = {
  avatar: [],
  invalid: [],
  partial: [
    new File(["ata"], "ata.pdf", { type: "application/pdf", lastModified: 1 }),
    new File(["pauta"], "pauta.pdf", {
      type: "application/pdf",
      lastModified: 1,
    }),
  ],
  disabled: [],
};

export const FILE_FIELD_ERRORS = {
  invalid: { type: "manual", message: "Envie o documento" },
  partial: [{ type: "manual", message: "Envie até 1 MB" }],
};
