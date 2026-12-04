import { describe, expect, test } from "vitest";

import { TextEntry } from "./textEntry.svelte";
import { parseTime } from "./timeInput";

function entryFor(initial: string) {
  const state = { value: initial, changes: [] as string[] };
  const entry = new TextEntry({
    value: () => state.value,
    setValue: (next) => {
      state.value = next;
      state.changes.push(next);
    },
    format: (time) => time,
    parse: parseTime,
    complete: (text) => /^\d{4}$/u.test(text),
  });
  return { state, entry };
}

describe("textEntry", () => {
  test("keeps the typed text while a complete entry updates the value", () => {
    const { state, entry } = entryFor("20:00");

    entry.type("1930");

    expect(state.value).toBe("19:30");
    expect(entry.text).toBe("1930");
  });

  test("normalises the text on commit", () => {
    const { entry } = entryFor("20:00");
    entry.type("1930");

    const changed = entry.commit();

    expect(changed).toBe(false);
    expect(entry.text).toBe("19:30");
  });

  test("commits an incomplete entry and reports the change", () => {
    const { state, entry } = entryFor("");
    entry.type("7");

    const changed = entry.commit();

    expect(changed).toBe(true);
    expect(state.value).toBe("07:00");
  });

  test("flags unreadable text until the user types again", () => {
    const { state, entry } = entryFor("20:00");
    entry.type("25");
    entry.commit();
    const flagged = entry.unreadable;

    entry.type("2");

    expect(flagged).toBe(true);
    expect(entry.unreadable).toBe(false);
    expect(state.value).toBe("20:00");
  });

  test("drops a pending edit when the value changes from outside", () => {
    const { state, entry } = entryFor("20:00");
    entry.type("25");
    entry.commit();

    state.value = "18:00";

    expect(entry.text).toBe("18:00");
    expect(entry.unreadable).toBe(false);
  });

  test("sets a value without reporting an unchanged one", () => {
    const { state, entry } = entryFor("20:00");

    const same = entry.set("20:00");
    const other = entry.set("21:00");

    expect([same, other]).toStrictEqual([false, true]);
    expect(state.changes).toStrictEqual(["21:00"]);
  });
});
