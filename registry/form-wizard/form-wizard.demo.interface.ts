import type { Control } from "react-hook-form";
import type { z } from "zod";

import type { IFormWizardStep } from "@/components/form/form-wizard.interface";

import type {
  badgeFormSchema,
  eventFormSchema,
} from "./form-wizard.demo.schema";

export type EventFormInput = z.input<typeof eventFormSchema>;
export type BadgeForm = z.infer<typeof badgeFormSchema>;
export type BadgeStep = IFormWizardStep<BadgeForm, BadgeForm>;
export type EventForm = z.output<typeof eventFormSchema>;
export type EventStep = IFormWizardStep<EventFormInput, EventForm>;

export interface IEventGuardProps {
  control: Control<EventFormInput, unknown, EventForm>;
  onMount: () => void;
}
