import type { z } from "zod";

import type { nameFormSchema } from "./form-submit-button.demo.schema";

export type NameForm = z.infer<typeof nameFormSchema>;
