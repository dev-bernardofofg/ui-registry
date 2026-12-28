import type { MutationCache } from "@tanstack/react-query";
import { toast } from "sonner";

import { DEFAULT_ERROR_MESSAGE } from "./mutation-toast.constant";
import type { IMutationToastOptions } from "./mutation-toast.interface";

// ui-registry: mutation-toast v0.4.0
export function createMutationToast({
  getErrorMessage = () => DEFAULT_ERROR_MESSAGE,
}: IMutationToastOptions = {}): MutationCache["config"] {
  return {
    onSuccess: async (_data, _variables, _result, { meta }, { client }) => {
      if (meta?.successMessage) toast.success(meta.successMessage);
      const { invalidates = [] } = meta || {};
      await Promise.all(
        invalidates.map((queryKey) => client.invalidateQueries({ queryKey })),
      );
    },
    onError: (error, _variables, _result, { meta }) => {
      if (meta?.errorMessage === false) return;
      const message = getErrorMessage(error);
      if (message === null) return;
      toast.error(meta?.errorMessage || message);
    },
  };
}
