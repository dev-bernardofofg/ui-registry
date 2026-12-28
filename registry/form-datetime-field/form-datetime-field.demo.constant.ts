export const MEETING_DEFAULTS = { startsAt: "", reminderAt: "" };

export const DATETIME_FIELD_DEFAULTS = {
  // 22h em São Paulo, 21h em Manaus e já dia 11 em UTC.
  filled: "2026-03-11T01:00:00.000Z",
  manaus: "2026-03-11T01:00:00.000Z",
  invalid: "",
  disabled: "2026-03-11T01:00:00.000Z",
};

export const DATETIME_FIELD_ERRORS = {
  invalid: { type: "manual", message: "Informe a data da entrega" },
};
