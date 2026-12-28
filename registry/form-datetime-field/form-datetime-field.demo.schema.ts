import { z } from "zod";

export const meetingSchema = z.object({
  startsAt: z.iso.datetime({ offset: true, error: "Informe data e hora" }),
  reminderAt: z
    .literal("")
    .or(z.iso.datetime({ offset: true, error: "Data ou hora inválida" })),
});
