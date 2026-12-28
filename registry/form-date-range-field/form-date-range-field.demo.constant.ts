export const MAX_STAY_DAYS = 10;
export const MIN_DAY = "2026-03-02";
export const MAX_DAY = "2026-04-30";

export const STAY_DEFAULTS = { stay: { from: "", to: "" } };

export const RANGE_FIELD_DEFAULTS = {
  filled: { from: "2026-03-05", to: "2026-03-10" },
  presets: { from: "", to: "" },
  invalid: { from: "", to: "" },
  disabled: { from: "2026-03-05", to: "2026-03-10" },
};

export const RANGE_FIELD_ERRORS = {
  invalid: { type: "manual", message: "Escolha o período das férias" },
};
