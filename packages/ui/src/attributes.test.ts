import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { textAttributes } from "./attributes";

function textNode(text: string) {
  const node = () => text;
  node.toString = () => text;
  return node;
}

describe("textAttributes", () => {
  test("turns callable text nodes into strings", () => {
    const title = faker.lorem.word();
    const label = faker.lorem.word();

    const attributes = textAttributes({ title: textNode(title), "aria-label": label });

    expect(attributes).toStrictEqual({ title, "aria-label": label });
  });

  test("keeps event handlers as functions", () => {
    const onclick = textNode(faker.lorem.word());

    const attributes = textAttributes({ onclick });

    expect(attributes.onclick).toBe(onclick);
  });

  test("keeps symbol keys such as attachments", () => {
    const attachment = Symbol("attachment");
    const attach = textNode(faker.lorem.word());

    const attributes = textAttributes({ [attachment]: attach });

    expect(attributes[attachment]).toBe(attach);
  });
});
