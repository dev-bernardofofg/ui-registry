import type { z } from "zod";

import type { customerSchema } from "./zod-br.demo.schema";

export type CustomerInput = z.input<typeof customerSchema>;
export type CustomerOutput = z.output<typeof customerSchema>;
