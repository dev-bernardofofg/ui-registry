import { useForm } from "react-hook-form";

import { FormOtpField } from "@/components/form/form-otp-field";
import { DemoState } from "@/demos/demo-state";

import {
  OTP_FIELD_DEFAULTS,
  OTP_FIELD_ERRORS,
  SHORT_OTP_LENGTH,
} from "./form-otp-field.demo.constant";
import { OtpForm } from "./form-otp-field.demo.form";

export function Demo() {
  const { control } = useForm({
    defaultValues: OTP_FIELD_DEFAULTS,
    errors: OTP_FIELD_ERRORS,
    shouldFocusError: false,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Interativo: completar o código já envia. Nada sai do navegador.">
        <OtpForm />
      </DemoState>
      <DemoState title="Vazio">
        <FormOtpField
          control={control}
          name="empty"
          label="Código do aplicativo"
        />
      </DemoState>
      <DemoState title="Preenchido, com 4 números">
        <FormOtpField
          control={control}
          name="filled"
          label="PIN"
          length={SHORT_OTP_LENGTH}
        />
      </DemoState>
      <DemoState title="Com erro">
        <FormOtpField
          control={control}
          name="invalid"
          label="Código do e-mail"
        />
      </DemoState>
      <DemoState title="Desabilitado">
        <FormOtpField
          control={control}
          name="disabled"
          label="PIN bloqueado"
          length={SHORT_OTP_LENGTH}
          disabled
        />
      </DemoState>
    </div>
  );
}
