import type {
  CustomerForm,
  IAccountForm,
} from "./form-query-sync.demo.interface";

export const EMPTY_CUSTOMER: CustomerForm = {
  name: "",
  phone: "",
  address: { city: "", district: "" },
  contacts: [],
};
export const FIRST_VERSION: CustomerForm = {
  name: "Ana Exemplo",
  phone: "(00) 90000-0001",
  address: { city: "Recife", district: "Boa Vista" },
  contacts: [{ name: "Bruno" }],
};
export const SECOND_VERSION: CustomerForm = {
  name: "Ana do Servidor",
  phone: "(00) 90000-0002",
  address: { city: "Natal", district: "Centro" },
  contacts: [{ name: "Carla" }, { name: "Davi" }],
};
export const QUERY_KEY = ["form-query-sync", "contact"];
export const QUERY_DELAY_MS = 500;
export const QUERY_ERROR = new Error("503");
export const EMPTY_ACCOUNT: IAccountForm = { name: "", phone: "" };
export const FIRST_ACCOUNT: IAccountForm = { name: "Ana", phone: "1" };
export const EMPTY_CONTACT = { name: "" };
