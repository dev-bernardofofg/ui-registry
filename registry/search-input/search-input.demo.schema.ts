import { z } from "zod";

export const demoSearchSchema = z.object({ q: z.string().default("") });
