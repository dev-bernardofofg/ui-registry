import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Countdown } from "@/components/countdown/countdown";
import type { ICountdownInput } from "@/components/countdown/countdown.interface";
import {
  createCountdownStore,
  createServerClock,
  formatRemaining,
  toAnnouncement,
} from "@/components/countdown/countdown.util";

const createStore = ({ expiresAt, ...clockInput }: ICountdownInput) =>
  createCountdownStore({ expiresAt, clock: createServerClock(clockInput) });

const SERVER_NOW = "2026-03-10T15:00:00Z";
const EXPIRES_AT = "2026-03-10T15:05:00Z";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(SERVER_NOW);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("tempo que falta", () => {
  it("sai da diferença, mesmo sem nenhum passo no meio", () => {
    const store = createStore({ expiresAt: EXPIRES_AT });
    expect(store.readRemaining()).toBe(300);
    vi.setSystemTime("2026-03-10T15:04:00Z");
    expect(store.readRemaining()).toBe(60);
    vi.setSystemTime("2026-03-10T15:04:59.500Z");
    expect(store.readRemaining()).toBe(1);
    vi.setSystemTime("2026-03-10T18:00:00Z");
    expect(store.readRemaining()).toBe(0);
  });

  it("serverNow corrige o relógio errado da máquina", () => {
    vi.setSystemTime("2026-03-10T17:30:00Z");
    const store = createStore({
      expiresAt: EXPIRES_AT,
      serverNow: SERVER_NOW,
    });
    expect(store.readRemaining()).toBe(300);
    vi.setSystemTime("2026-03-10T17:31:00Z");
    expect(store.readRemaining()).toBe(240);
  });

  it("receivedAt desconta o tempo que a resposta ficou no cache", () => {
    const receivedAt = Date.now();
    vi.setSystemTime("2026-03-10T15:02:00Z");
    const input = { expiresAt: EXPIRES_AT, serverNow: SERVER_NOW };
    expect(createStore({ ...input, receivedAt }).readRemaining()).toBe(180);
    // Sem receivedAt, a contagem recomeça: é o que a doc avisa.
    expect(createStore(input).readRemaining()).toBe(300);
  });

  it("prazo novo no mesmo relógio não ganha tempo a mais", () => {
    const clock = createServerClock({ serverNow: SERVER_NOW });
    const first = createCountdownStore({ expiresAt: EXPIRES_AT, clock });
    expect(first.readRemaining()).toBe(300);
    vi.advanceTimersByTime(100_000);
    const extended = createCountdownStore({
      expiresAt: "2026-03-10T15:06:40Z",
      clock,
    });
    expect(extended.readRemaining()).toBe(300);
  });

  it("o relógio vale desde a resposta, mesmo sem prazo ainda", () => {
    const clock = createServerClock({ serverNow: SERVER_NOW });
    expect(
      createCountdownStore({ expiresAt: null, clock }).readRemaining(),
    ).toBeNull();
    vi.advanceTimersByTime(60_000);
    expect(
      createCountdownStore({ expiresAt: EXPIRES_AT, clock }).readRemaining(),
    ).toBe(240);
  });

  it("atrasar o relógio da máquina não devolve tempo, e dormir desconta", () => {
    const store = createStore({ expiresAt: EXPIRES_AT, serverNow: SERVER_NOW });
    expect(store.readRemaining()).toBe(300);
    vi.advanceTimersByTime(60_000);
    vi.setSystemTime("2026-03-10T14:51:00Z");
    expect(store.readRemaining()).toBe(240);
    vi.advanceTimersByTime(10_000);
    expect(store.readRemaining()).toBe(230);
    // Suspensa: o relógio anda, e o performance.now() não.
    vi.setSystemTime("2026-03-10T14:52:10Z");
    expect(store.readRemaining()).toBe(170);
  });

  it("40 minutos de leituras frequentes não acumulam erro", () => {
    const store = createStore({
      expiresAt: "2026-03-10T16:00:00Z",
      serverNow: SERVER_NOW,
    });
    store.readRemaining();
    for (let count = 0; count < 24_000; count++) {
      vi.advanceTimersByTime(100);
      store.readRemaining();
    }
    expect(store.readRemaining()).toBe(1200);
  });

  it.each([1.5, 2.5])(
    "chega a zero quando o prazo vence entre duas leituras, a partir de %s ms",
    (startMs) => {
      vi.stubGlobal("document", new EventTarget());
      vi.stubGlobal("window", new EventTarget());
      let now = Date.parse(EXPIRES_AT) - startMs;
      // Cada leitura custa 1 ms, como em máquina ocupada.
      const readNow = () => (now += 1);
      const store = createCountdownStore({
        expiresAt: EXPIRES_AT,
        clock: { readNow, serverTime: null },
      });
      let shown = store.readInitial();
      const stop = store.subscribe(() => {
        shown = store.readRemaining();
      });
      vi.runAllTimers();
      stop();
      expect(shown).toBe(0);
    },
  );

  it("sem prazo não expira", () => {
    expect(createStore({ expiresAt: null }).readRemaining()).toBeNull();
    expect(createStore({ expiresAt: "" }).readRemaining()).toBeNull();
  });

  it("recusa prazo sem fuso", () => {
    expect(() => createStore({ expiresAt: "2026-03-10T15:05:00" })).toThrow(
      "Instante inválido",
    );
  });
});

describe("primeiro HTML", () => {
  it("não depende do relógio", () => {
    const withServer = { expiresAt: EXPIRES_AT, serverNow: SERVER_NOW };
    const first = renderToString(createElement(Countdown, withServer));
    vi.setSystemTime("2026-03-10T15:03:21Z");
    expect(renderToString(createElement(Countdown, withServer))).toBe(first);
    expect(first).toContain("05:00");
    expect(
      renderToString(createElement(Countdown, { expiresAt: EXPIRES_AT })),
    ).toContain("--:--");
  });
});

describe("texto", () => {
  it.each([
    [null, "--:--"],
    [0, "00:00"],
    [9, "00:09"],
    [300, "05:00"],
    [3600, "01:00:00"],
    [90_061, "1d 01:01:01"],
  ])("%s segundos: %s", (seconds, expected) => {
    expect(formatRemaining(seconds)).toBe(expected);
  });

  it("o anúncio só muda nos marcos", () => {
    const texts: string[] = [];
    for (let seconds = 400; seconds > 0; seconds--) {
      const text = toAnnouncement(seconds) || "";
      if (texts[texts.length - 1] !== text) texts.push(text);
    }
    expect(texts).toEqual([
      "",
      "Faltam menos de 5 minutos",
      "Falta menos de 1 minuto",
      "Faltam menos de 10 segundos",
    ]);
  });
});
