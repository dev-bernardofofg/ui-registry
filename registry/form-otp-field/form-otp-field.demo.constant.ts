export const OTP_LENGTH = 6;
export const SHORT_OTP_LENGTH = 4;
export const VERIFY_DELAY_MS = 400;
export const FILLED_CODE = "012345";

export const OTP_FORM_DEFAULTS = { code: "" };

export const OTP_FIELD_DEFAULTS = {
  empty: "",
  filled: "0427",
  invalid: "123456",
  disabled: "1234",
};

export const OTP_FIELD_ERRORS = {
  invalid: { type: "manual", message: "Código inválido ou vencido" },
};
