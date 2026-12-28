import { describe, expect, it } from "vitest";

import {
  addFiles,
  formatFileSize,
  toFileMessages,
} from "@/components/form/form-file-field.util";

const createFile = (name: string) =>
  new File(["conteúdo"], name, { lastModified: 1 });
const A = createFile("a.png");
const B = createFile("b.png");

describe("addFiles", () => {
  it("sem multiple, troca o arquivo e fica com um só", () => {
    expect(
      addFiles({ current: [A], added: [B, A], isMultiple: false }),
    ).toEqual([B]);
  });

  it("com multiple, junta sem repetir o mesmo arquivo", () => {
    const files = addFiles({
      current: [A],
      added: [createFile("a.png"), B],
      isMultiple: true,
    });
    expect(files.map(({ name }) => name)).toEqual(["a.png", "b.png"]);
    expect(files[0]).toBe(A);
  });
});

describe("formatFileSize", () => {
  it.each([
    [0, "0 B"],
    [1023, "1.023 B"],
    [1536, "1,5 KB"],
    [5 * 1024 * 1024, "5 MB"],
    [2048 * 1024 ** 3, "2.048 GB"],
  ])("%d vira %j", (bytes, expected) => {
    expect(formatFileSize(bytes)).toBe(expected);
  });
});

describe("toFileMessages", () => {
  it("diz qual arquivo tem erro", () => {
    const error = [undefined, { type: "too_big", message: "Envie até 1 MB" }];
    expect(
      toFileMessages({ error, checkedFiles: [A, B], files: [A, B] }),
    ).toEqual([{ message: "b.png: Envie até 1 MB" }]);
  });

  it("arquivo removido leva o erro com ele", () => {
    const error = [{ type: "too_big", message: "Envie até 1 MB" }];
    expect(toFileMessages({ error, checkedFiles: [A, B], files: [B] })).toEqual(
      [],
    );
  });

  it("lê o erro do campo", () => {
    const error = { message: "Envie o arquivo" };
    expect(toFileMessages({ error, checkedFiles: [], files: [] })).toEqual([
      { message: "Envie o arquivo" },
    ]);
    expect(
      toFileMessages({ error: undefined, checkedFiles: [A], files: [A] }),
    ).toEqual([]);
  });
});
