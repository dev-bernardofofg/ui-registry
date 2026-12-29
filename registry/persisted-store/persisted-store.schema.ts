import { z } from "zod";

// ui-registry: persisted-store v0.6.0
export const storedStateSchema = z.record(z.string(), z.unknown());
