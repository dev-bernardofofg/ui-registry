import { afterEach, describe, expect, it, vi } from "vitest";

import {
  formatCnpj,
  formatCpf,
  formatCurrency,
  formatDate,
  formatPhone,
  isValidCnpj,
  isValidCpf,
  isValidDate,
  isValidPhone,
  normalizeDocument,
  normalizePhone,
} from "@/lib/format-br";

const NBSP = "\u00a0";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("formatCurrency", () => {
  it.each([
    [1234567.89, `R$${NBSP}1.234.567,89`],
    [0, `R$${NBSP}0,00`],
    [-12.5, `-R$${NBSP}12,50`],
  ])("formata %s em reais", (value, expected) => {
    expect(formatCurrency(value)).toBe(expected);
  });

  it.each([
    [1.004, `R$${NBSP}1,00`],
    [1.005, `R$${NBSP}1,01`],
    [2.675, `R$${NBSP}2,68`],
    [-1.005, `-R$${NBSP}1,01`],
    [0.1 + 0.2, `R$${NBSP}0,30`],
  ])("arredonda %s para o centavo mais próximo", (value, expected) => {
    expect(formatCurrency(value)).toBe(expected);
  });

  it.each([-0, -0.001])("não mostra zero negativo para %s", (value) => {
    expect(formatCurrency(value)).toBe(`R$${NBSP}0,00`);
  });

  it.each([null, undefined, Number.NaN, Number.POSITIVE_INFINITY])(
    "devolve vazio para %s",
    (value) => {
      expect(formatCurrency(value)).toBe("");
    },
  );
});

describe("formatDate", () => {
  it.each(["America/Los_Angeles", "UTC", "Asia/Tokyo"])(
    "não muda o dia de data sem hora com a máquina em %s",
    (machineTimeZone) => {
      vi.stubEnv("TZ", machineTimeZone);

      expect(formatDate("2026-03-10")).toBe("10/03/2026");
    },
  );

  it.each(["America/Los_Angeles", "UTC", "Asia/Tokyo"])(
    "usa o dia de São Paulo para instante com a máquina em %s",
    (machineTimeZone) => {
      vi.stubEnv("TZ", machineTimeZone);

      expect(formatDate("2026-03-10T02:59:59.999Z")).toBe("09/03/2026");
      expect(formatDate("2026-03-10T03:00:00.000Z")).toBe("10/03/2026");
    },
  );

  it("respeita o deslocamento escrito no instante", () => {
    expect(formatDate("2026-03-10T23:30:00-03:00")).toBe("10/03/2026");
  });

  it("aceita outro fuso", () => {
    expect(formatDate("2026-03-10T03:30:00Z", "America/Manaus")).toBe(
      "09/03/2026",
    );
  });

  it("ignora o fuso pedido quando a data não tem hora", () => {
    expect(formatDate("2026-03-10", "Asia/Tokyo")).toBe("10/03/2026");
  });

  // APIs costumam gravar data pura assim: no fuso padrão, sairia o dia anterior.
  it("mostra o dia gravado como meia-noite UTC quando o fuso pedido é UTC", () => {
    expect(formatDate("1990-05-20T00:00:00.000Z", "UTC")).toBe("20/05/1990");
    expect(formatDate("1990-05-20T00:00:00.000Z")).toBe("19/05/1990");
  });

  it("aceita Date", () => {
    expect(formatDate(new Date("2026-03-10T02:00:00Z"))).toBe("09/03/2026");
  });

  it.each([null, undefined, "", new Date("inválida")])(
    "devolve vazio para %s",
    (value) => {
      expect(formatDate(value)).toBe("");
    },
  );

  it.each([
    "2026-02-30",
    "10/03/2026",
    "2026-03-10T10:00:00",
    "2026-02-30T10:00:00Z",
    "2026-03-10T25:00:00Z",
    "ontem",
  ])("devolve %s sem mudança por não ser data ISO válida", (value) => {
    expect(formatDate(value)).toBe(value);
  });
});

describe("isValidDate", () => {
  it.each(["2026-03-10", "2024-02-29", "2026-03-10T03:00:00Z"])(
    "aceita %s",
    (value) => {
      expect(isValidDate(value)).toBe(true);
    },
  );

  it.each(["", "2026-02-29", "2026-13-01", "10/03/2026", "2026-03-10T10:00"])(
    "rejeita %j",
    (value) => {
      expect(isValidDate(value)).toBe(false);
    },
  );
});

describe("CPF", () => {
  it.each(["11144477735", "111.444.777-35", " 111 444 777 35 "])(
    "formata %j",
    (value) => {
      expect(formatCpf(value)).toBe("111.444.777-35");
    },
  );

  it("formata sem validar o dígito", () => {
    expect(formatCpf("11144477700")).toBe("111.444.777-00");
  });

  it.each([null, undefined, ""])("devolve vazio para %s", (value) => {
    expect(formatCpf(value)).toBe("");
  });

  it.each(["111444777", "111444777351", "RG 11144477735"])(
    "devolve %j sem mudança",
    (value) => {
      expect(formatCpf(value)).toBe(value);
    },
  );

  // 123.456.789-09 exercita o resto menor que 2, em que o dígito é 0.
  it.each(["111.444.777-35", "11144477735", "123.456.789-09"])(
    "valida %s",
    (value) => {
      expect(isValidCpf(value)).toBe(true);
    },
  );

  it.each([
    "",
    "11144477734",
    "11144477725",
    "1114447773",
    "11111111111",
    "00000000000",
    "1114447773A",
  ])("rejeita %j", (value) => {
    expect(isValidCpf(value)).toBe(false);
  });
});

describe("CNPJ", () => {
  it.each([
    ["12345678000195", "12.345.678/0001-95"],
    ["12ABC34501DE35", "12.ABC.345/01DE-35"],
    ["12.abc.345/01de-35", "12.ABC.345/01DE-35"],
  ])("formata %s", (value, expected) => {
    expect(formatCnpj(value)).toBe(expected);
  });

  it.each([null, undefined, ""])("devolve vazio para %s", (value) => {
    expect(formatCnpj(value)).toBe("");
  });

  it.each(["1234567800019", "12ABC34501DE3X", "12ÁBC34501DE35"])(
    "devolve %j sem mudança",
    (value) => {
      expect(formatCnpj(value)).toBe(value);
    },
  );

  // 12.345.678/0001-95 e 12.ABC.345/01DE-35 são os exemplos da Receita Federal.
  it.each([
    "12.345.678/0001-95",
    "98.765.432/0001-98",
    "12.ABC.345/01DE-35",
    "12abc34501de35",
    "12.345.678/E08G-16",
  ])("valida %s", (value) => {
    expect(isValidCnpj(value)).toBe(true);
  });

  it.each([
    "",
    "12345678000194",
    "12345678000185",
    "12ABC34501DE34",
    "12ABD34501DE35",
    "12ABC34501DE3X",
    "00000000000000",
    "1234567800019",
  ])("rejeita %j", (value) => {
    expect(isValidCnpj(value)).toBe(false);
  });
});

describe("telefone", () => {
  it.each([
    ["81900001234", "(81) 90000-1234"],
    ["8130000000", "(81) 3000-0000"],
    ["+55 (81) 90000-1234", "(81) 90000-1234"],
    ["558130000000", "(81) 3000-0000"],
    ["55900001234", "(55) 90000-1234"],
  ])("formata %s", (value, expected) => {
    expect(formatPhone(value)).toBe(expected);
  });

  it.each([null, undefined, ""])("devolve vazio para %s", (value) => {
    expect(formatPhone(value)).toBe("");
  });

  it.each(["900001234", "08001234567", "+1 415 555 0123", "ramal 12"])(
    "devolve %j sem mudança",
    (value) => {
      expect(formatPhone(value)).toBe(value);
    },
  );

  it.each(["81900001234", "(81) 3000-0000", "+55 81 90000-1234"])(
    "valida %s",
    (value) => {
      expect(isValidPhone(value)).toBe(true);
    },
  );

  it.each([
    "",
    "900001234",
    "20900001234",
    "81800001234",
    "8190000000",
    "08001234567",
    "+1 415 555 0123",
  ])("rejeita %j", (value) => {
    expect(isValidPhone(value)).toBe(false);
  });
});

describe("telefone de outro país", () => {
  it.each([
    "+51 987 654 321",
    "+34 912 345 678",
    "+33 9 12 34 56 78",
    "+55 90000-1234",
  ])("%s não vira telefone brasileiro", (value) => {
    expect(isValidPhone(value)).toBe(false);
    expect(formatPhone(value)).toBe(value);
  });

  it("mantém o código do país ao tirar a máscara", () => {
    expect(normalizePhone("+51 987 654 321")).toBe("+51987654321");
  });
});

describe("código do Brasil", () => {
  it.each([
    "+55 81 98765-4321",
    "+(55) 81 98765-4321",
    "(+55) 81 98765-4321",
    "5581987654321",
    "55 (81) 98765-4321",
    "(55) (81) 98765-4321",
    "(55)(81) 98765-4321",
  ])("sai de %s", (value) => {
    expect(normalizePhone(value)).toBe("81987654321");
    expect(isValidPhone(value)).toBe(true);
    expect(formatPhone(value)).toBe("(81) 98765-4321");
  });

  it("fica quando é o DDD", () => {
    expect(normalizePhone("(55) 99321-1234")).toBe("55993211234");
    expect(isValidPhone("(55) 99321-1234")).toBe(true);
  });
});

describe("rótulo do documento", () => {
  it.each(["CPF 621.106.781-00", "cpf: 62110678100", "CPF:621.106.781-00"])(
    "sai de %j",
    (value) => {
      expect(normalizeDocument(value)).toBe("62110678100");
      expect(isValidCpf(value)).toBe(true);
      expect(isValidCnpj(value)).toBe(false);
    },
  );

  // CNPJ válido que começa por "CPF".
  it.each(["CPF62110678100", "CP.F62.110/6781-00"])(
    "não muda %s, que é CNPJ",
    (value) => {
      expect(normalizeDocument(value)).toBe("CPF62110678100");
      expect(isValidCnpj(value)).toBe(true);
    },
  );
});

describe("normalização", () => {
  it("tira a máscara do documento e usa maiúsculas", () => {
    expect(normalizeDocument("12.abc.345/01de-35")).toBe("12ABC34501DE35");
  });

  it("tira a máscara e o código do Brasil do telefone", () => {
    expect(normalizePhone("+55 (81) 90000-1234")).toBe("81900001234");
  });
});
