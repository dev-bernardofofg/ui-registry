import { z } from "zod";

export const loginSearchSchema = z.object({ returnTo: z.string().optional() });
