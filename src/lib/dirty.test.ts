import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { formSnapshot } from "./dirty";

function data(entries: [string, string | File][]) {
  const form = new FormData();
  for (const [name, value] of entries) {
    form.append(name, value);
  }
  return form;
}

describe("formSnapshot", () => {
  const name = faker.lorem.word();
  const value = faker.lorem.words(3);

  test("is equal for the same values", () => {
    const before = formSnapshot(data([[name, value]]));
    const after = formSnapshot(data([[name, value]]));

    expect(after).toBe(before);
  });

  test("differs when a value changes", () => {
    const before = formSnapshot(data([[name, value]]));
    const after = formSnapshot(data([[name, `${value}!`]]));

    expect(after).not.toBe(before);
  });

  test("differs when a value is added", () => {
    const before = formSnapshot(data([[name, value]]));
    const after = formSnapshot(
      data([
        [name, value],
        [name, value],
      ]),
    );

    expect(after).not.toBe(before);
  });

  test("tells a picked file from no file", () => {
    const empty = formSnapshot(data([[name, new File([], "")]]));
    const picked = formSnapshot(data([[name, new File([value], "receipt.pdf")]]));

    expect(picked).not.toBe(empty);
  });

  test("keeps names and values apart", () => {
    const joined = formSnapshot(data([["a", "b=c"]]));
    const split = formSnapshot(data([["a=b", "c"]]));

    expect(split).not.toBe(joined);
  });
});
