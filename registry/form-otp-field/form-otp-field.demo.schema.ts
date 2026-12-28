import { z } from "zod";

import { OTP_LENGTH } from "./form-otp-field.demo.constant";

export const otpFormSchema = z.object({
  code: z.string().length(OTP_LENGTH, `Informe os ${OTP_LENGTH} números`),
});
