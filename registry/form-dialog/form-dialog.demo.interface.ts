import type { z } from "zod";

import type { FieldPattern } from "@/lib/field-pattern.interface";

import type { contactFormSchema } from "./form-dialog.demo.schema";

export type ContactForm = z.infer<typeof contactFormSchema>;
export type ContactField = FieldPattern<ContactForm>;

export type NameField = "name";

export interface IContact extends ContactForm {
  id: string;
}

export interface IContactDialogProps {
  onSave: (contact: IContact) => void;
}
