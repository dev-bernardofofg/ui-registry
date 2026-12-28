import {
  GONE_ERROR_NAME,
  GONE_MESSAGE,
  NOT_FOUND_STATUS,
} from "./crud-resource.constant";

// ui-registry: crud-resource v0.4.0
export class ResourceGoneError extends Error {
  readonly status = NOT_FOUND_STATUS;
  // O toApiError, do api-client, lê o texto daqui: o de um Error comum costuma ser técnico.
  readonly body = { message: GONE_MESSAGE };

  constructor(cause: unknown) {
    super(GONE_MESSAGE);
    this.name = GONE_ERROR_NAME;
    // O segundo parâmetro do Error só existe a partir da lib ES2022.
    Object.defineProperty(this, "cause", { value: cause });
  }
}
