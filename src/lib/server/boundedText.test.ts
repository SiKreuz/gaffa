import { describe, expect, test } from "vitest";

import { boundedText } from "./boundedText";

const url = "https://gaffa.example";

function streamed(chunks: Uint8Array<ArrayBuffer>[]) {
  const sent = { chunks: 0, cancelled: false };
  const body = new ReadableStream<Uint8Array<ArrayBuffer>>(
    {
      pull(controller) {
        const chunk = chunks[sent.chunks];
        if (chunk === undefined) {
          controller.close();
          return;
        }
        sent.chunks += 1;
        controller.enqueue(chunk);
      },
      cancel() {
        sent.cancelled = true;
      },
    },
    { highWaterMark: 0 },
  );
  return { request: new Request(url, { method: "POST", body }), sent };
}

describe("bounded text", () => {
  test("stops reading once the limit is passed", async () => {
    const { request, sent } = streamed(Array.from({ length: 10 }, () => new Uint8Array(100)));

    const text = await boundedText(request, 250);

    expect(text).toBeUndefined();
    expect(sent).toStrictEqual({ chunks: 3, cancelled: true });
  });

  test("does not wait for the rest of the body to be cancelled", async () => {
    const body = new ReadableStream<Uint8Array<ArrayBuffer>>({
      start(controller) {
        controller.enqueue(new Uint8Array(100));
      },
      cancel: () => Promise.withResolvers<undefined>().promise,
    });
    const read = boundedText(new Request(url, { method: "POST", body }), 10);

    const outcome = await Promise.race([read, Bun.sleep(500).then(() => "still waiting")]);

    expect(outcome).toBeUndefined();
  });

  test.for([
    ["at the limit", "x".repeat(10), "x".repeat(10)],
    ["above the limit", "x".repeat(11), undefined],
    ["above the limit in bytes only", "ü".repeat(6), undefined],
  ] as const)("reads a body %s", async ([, body, expected]) => {
    const text = await boundedText(new Request(url, { method: "POST", body }), 10);

    expect(text).toBe(expected);
  });

  test("keeps a character split between two chunks", async () => {
    const bytes = new TextEncoder().encode("Köln");
    const { request } = streamed([bytes.slice(0, 2), bytes.slice(2)]);

    const text = await boundedText(request, 100);

    expect(text).toBe("Köln");
  });

  test("reads a missing body as empty", async () => {
    const text = await boundedText(new Request(url, { method: "POST" }), 10);

    expect(text).toBe("");
  });
});
