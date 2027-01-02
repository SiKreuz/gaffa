import type { ActionResult, SubmitFunction } from "$app/forms";
import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect, test, vi } from "vitest";

import { guarded } from "./enhance";

type Submission = Parameters<SubmitFunction>[0];

const action = new URL(faker.internet.url());
const success: ActionResult = { type: "success", status: 200, location: "/" };
const offline: ActionResult = { type: "error", error: { status: 500, message: "Internal Error" } };

function fakeForm(): HTMLFormElement {
  const form: unknown = {};
  // @ts-expect-error -- unit tests have no DOM, and only the form's identity counts here
  return form;
}

function submission(formElement = fakeForm()) {
  return {
    action,
    formData: new FormData(),
    formElement,
    controller: new AbortController(),
    submitter: null,
    cancel: vi.fn<() => void>(),
  } satisfies Submission;
}

async function answer(submit: SubmitFunction, sent: Submission, result: ActionResult) {
  const update = vi.fn<() => Promise<void>>(() => Promise.resolve());
  const settle = await submit(sent);
  assert(settle);
  await settle({ ...sent, result, update });
  return update;
}

describe("guarded", () => {
  test("cancels a second submit while the first is running", async () => {
    const callback = vi.fn<SubmitFunction>();
    const submit = guarded(callback, {});
    const first = submission();
    const second = submission(first.formElement);

    await submit(first);
    await submit(second);

    expect(first.cancel).not.toHaveBeenCalled();
    expect(second.cancel).toHaveBeenCalledExactlyOnceWith();
    expect(callback).toHaveBeenCalledExactlyOnceWith(expect.anything());
  });

  test("keeps the lock when the form gets a new handler meanwhile", async () => {
    const first = submission();
    const second = submission(first.formElement);

    await guarded(undefined, {})(first);
    await guarded(undefined, {})(second);

    expect(second.cancel).toHaveBeenCalledExactlyOnceWith();
  });

  test("lets another form save at the same time", async () => {
    const submit = guarded(undefined, {});
    const other = submission();

    await submit(submission());
    await submit(other);

    expect(other.cancel).not.toHaveBeenCalled();
  });

  test("sends every submit of a form that may repeat", async () => {
    const submit = guarded(undefined, { repeat: true });
    const second = submission();

    await submit(submission(second.formElement));
    await submit(second);

    expect(second.cancel).not.toHaveBeenCalled();
  });

  test.for<ActionResult>([
    success,
    { type: "failure", status: 400, location: "/" },
    { type: "redirect", status: 303, location: "/" },
    offline,
  ])("accepts the next submit after $type", async (result) => {
    const submit = guarded(undefined, {});
    const sent = submission();

    await answer(submit, sent, result);
    await submit(sent);

    expect(sent.cancel).not.toHaveBeenCalled();
  });

  test("accepts the next submit after the callback cancelled", async () => {
    const submit = guarded(({ cancel }) => {
      cancel();
    }, {});
    const sent = submission();

    await submit(sent);
    await submit(sent);

    expect(sent.cancel).toHaveBeenCalledTimes(2);
  });

  test("accepts the next submit after the callback threw", async () => {
    const problem = new Error(faker.lorem.sentence());
    const sent = submission();
    const broken = guarded(() => {
      throw problem;
    }, {});

    await expect(broken(sent)).rejects.toThrow(problem);
    await guarded(undefined, {})(sent);

    expect(sent.cancel).not.toHaveBeenCalled();
  });

  test("updates the page when no callback is given", async () => {
    const update = await answer(guarded(undefined, {}), submission(), success);

    expect(update).toHaveBeenCalledExactlyOnceWith();
  });

  test("keeps the page and still runs the callback when the save fails", async () => {
    const settled = vi.fn<(type: string) => void>();
    const submit = guarded(
      () =>
        async ({ result, update }) => {
          await update();
          settled(result.type);
        },
      {},
    );

    const update = await answer(submit, submission(), offline);

    expect(update).not.toHaveBeenCalled();
    expect(settled).toHaveBeenCalledExactlyOnceWith("error");
  });

  const message = faker.lorem.sentence();

  test.for<{ name: string; status: number | undefined; reason: string | null }>([
    { name: "no answer", status: undefined, reason: null },
    { name: "a refusal", status: 404, reason: message },
    { name: "a server error", status: 500, reason: null },
  ])("reports $name", async ({ status, reason }) => {
    const onfailure = vi.fn<(failure: unknown) => void>();
    const error = { status: 500, message };

    await answer(guarded(undefined, { onfailure }), submission(), { type: "error", status, error });

    expect(onfailure.mock.calls.map(([failure]) => failure)).toStrictEqual([null, { reason }]);
  });

  test("clears an earlier failure when a save starts", async () => {
    const onfailure = vi.fn<(failure: unknown) => void>();

    await guarded(undefined, { onfailure })(submission());

    expect(onfailure).toHaveBeenCalledExactlyOnceWith(null, expect.anything());
  });
});
