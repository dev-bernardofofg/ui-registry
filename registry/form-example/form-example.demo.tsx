import { FormExample } from "@/components/form-example/form-example";
import { DemoState } from "@/demos/demo-state";

export function Demo() {
  return (
    <div className="max-w-lg">
      <DemoState title="Interativo: envie vazio para ver os erros. Nada sai do navegador.">
        <FormExample onSubmit={async () => undefined} />
      </DemoState>
    </div>
  );
}
