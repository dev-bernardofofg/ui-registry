import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormOtpField } from "@/components/form/form-otp-field";
import { Button } from "@/components/ui/button";
import { fakeRequest } from "@/demos/demo-api.util";
import { DemoOutput } from "@/demos/demo-output";
import { DemoValues } from "@/demos/demo-values";

import {
  FILLED_CODE,
  OTP_FORM_DEFAULTS,
  VERIFY_DELAY_MS,
} from "./form-otp-field.demo.constant";
import { otpFormSchema } from "./form-otp-field.demo.schema";

export function OtpForm() {
  const [sentCodes, setSentCodes] = useState<string[]>([]);
  const { control, handleSubmit, reset, setValue } = useForm({
    resolver: zodResolver(otpFormSchema),
    defaultValues: OTP_FORM_DEFAULTS,
  });

  const submit = handleSubmit(async ({ code }) => {
    setSentCodes((codes) => [...codes, code]);
    await fakeRequest({ data: null, delayMs: VERIFY_DELAY_MS });
  });

  return (
    <form noValidate onSubmit={submit} className="flex min-w-0 flex-col gap-4">
      <FormOtpField
        control={control}
        name="code"
        label="Código de verificação"
        description="Enviado por mensagem. Dá para colar."
        onComplete={() => submit()}
      />
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Enviar</Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setValue("code", FILLED_CODE)}
        >
          Preencher
        </Button>
        <Button type="button" variant="outline" onClick={() => reset()}>
          Limpar
        </Button>
      </div>
      <DemoValues control={control} />
      <DemoOutput label="Envios" value={sentCodes} />
    </form>
  );
}
