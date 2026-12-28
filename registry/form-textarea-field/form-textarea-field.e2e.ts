import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, findState } from "../../scripts/e2e.util.ts";

export const scenarios: IE2eScenario[] = [
  {
    name: "Enter quebra a linha",
    run: async ({ demo }) => {
      const notes = demo.getByLabel("Observações");
      await notes.pressSequentially("um");
      await notes.press("Enter");
      await notes.pressSequentially("dois");
      await expectEqual(() => notes.inputValue(), "um\ndois");
    },
  },
  {
    name: "campo com erro aponta para a mensagem",
    run: async ({ demo }) => {
      const state = findState(demo, "Com erro");
      const errorId = await state.getByRole("alert").getAttribute("id");
      const reason = state.getByRole("textbox");
      await expectEqual(() => reason.getAttribute("aria-describedby"), errorId);
    },
  },
];
