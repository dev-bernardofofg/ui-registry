import { z } from "zod";

// ui-registry: persisted-store v0.4.0
export const storedStateSchema = z.record(z.string(), z.unknown());
