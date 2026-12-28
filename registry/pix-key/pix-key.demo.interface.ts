import type { Control } from "react-hook-form";

import type { PixKeyType } from "@/lib/pix-key.interface";

export interface IPixKeyFormValues {
  key: string;
  type: PixKeyType | "";
}

export interface IPixKeyResultProps {
  control: Control<IPixKeyFormValues>;
}
