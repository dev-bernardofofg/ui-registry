import { Link } from "@tanstack/react-router";

import { EDIT_PATH, LIST_PATH } from "./form-unsaved-guard.demo.constant";

export function ContactList() {
  return (
    <div className="flex flex-col items-start gap-2 text-sm">
      <p>Lista de contatos</p>
      <Link
        to={LIST_PATH}
        search={{ ordem: "nome" }}
        className="underline underline-offset-4"
      >
        Ordenar por nome
      </Link>
      <Link to={EDIT_PATH} className="underline underline-offset-4">
        Editar contato
      </Link>
    </div>
  );
}
