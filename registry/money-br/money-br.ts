import { CENTS_EXPONENT, CENTS_PER_REAL } from "./money-br.constant";

// ui-registry: money-br v0.6.0
function assertCents(cents: number) {
  if (Number.isSafeInteger(cents)) return;
  throw new RangeError(
    `Centavos precisam ser um número inteiro. Recebido: ${cents}. Para converter reais, use toCents.`,
  );
}

export function toCents(amount: number) {
  if (!Number.isFinite(amount)) {
    throw new RangeError(`Valor em reais inválido: ${amount}.`);
  }
  // 1.005 * 100 dá 100.49999999999999. Mudar o expoente do texto não passa pela multiplicação.
  const [digits = "", exponent = "0"] = String(Math.abs(amount)).split("e");
  const cents = Math.round(
    Number(`${digits}e${Number(exponent) + CENTS_EXPONENT}`),
  );
  assertCents(cents);
  // Math.round(-100.5) dá -100: o sinal volta depois, para -1.005 espelhar 1.005.
  if (amount < 0 && cents > 0) return -cents;
  return cents;
}

export function fromCents(cents: number) {
  assertCents(cents);
  return cents / CENTS_PER_REAL;
}

export function sumCents(values: readonly number[]) {
  let total = 0;
  for (const cents of values) {
    assertCents(cents);
    total += cents;
  }
  assertCents(total);
  return total;
}

// A sobra vai de um em um centavo para as primeiras partes: a soma é sempre igual ao total.
export function splitCents(total: number, parts: number) {
  assertCents(total);
  if (!Number.isSafeInteger(parts) || parts < 1) {
    throw new RangeError(
      `O número de partes precisa ser inteiro e maior que zero. Recebido: ${parts}.`,
    );
  }
  const remainder = Math.abs(total % parts);
  const share = (total - (total % parts)) / parts;
  const unit = Math.sign(total);

  return Array.from({ length: parts }, (_, position) => {
    if (position < remainder) return share + unit;
    return share;
  });
}
