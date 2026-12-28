import type { z } from "zod";

import type { meetingSchema } from "./form-datetime-field.demo.schema";

export type MeetingValues = z.input<typeof meetingSchema>;
