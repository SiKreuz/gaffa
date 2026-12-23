import { fail } from "@sveltejs/kit";
import { describe, expect, test, vi } from "vitest";

import type { GigId } from "#lib/ids.js";
import { fakeId } from "#lib/testing/ids.js";

import { afterSuccess } from "./afterSuccess";

const event = { params: { id: fakeId("gig") } };

const saved = () => Promise.resolve({ section: "rsvp", success: true as const });

const rejected = () => Promise.resolve(fail(400, { errors: {} }));

const broken = () => Promise.reject(new Error("Discord down"));

const stalled = () => Promise.withResolvers<undefined>().promise;

describe("afterSuccess", () => {
  test("runs the follow-up for the gig and its event after a successful action", async () => {
    const followUp = vi.fn<(gigId: GigId, from: typeof event) => Promise<void>>(() =>
      Promise.resolve(),
    );

    const result = await afterSuccess(saved, followUp)(event);

    expect(result).toStrictEqual({ section: "rsvp", success: true });
    expect(followUp).toHaveBeenCalledWith(event.params.id, event);
  });

  test("skips the follow-up when the action fails", async () => {
    const followUp = vi.fn<(gigId: GigId) => Promise<void>>(() => Promise.resolve());

    await afterSuccess(rejected, followUp)(event);

    expect(followUp).not.toHaveBeenCalled();
  });

  test("keeps the action's result when the follow-up throws", async () => {
    const error = vi.spyOn(console, "error").mockReturnValue();

    const result = await afterSuccess(saved, broken)(event);

    expect(result).toStrictEqual({ section: "rsvp", success: true });

    await vi.waitFor(() => {
      expect(error).toHaveBeenCalledWith("Discord follow-up failed", expect.any(Error));
    });
  });

  test("answers without waiting for the follow-up", async () => {
    const result = await afterSuccess(saved, stalled)(event);

    expect(result).toStrictEqual({ section: "rsvp", success: true });
  });

  test("waits for the follow-up when asked to", async () => {
    const steps: string[] = [];
    const followUp = async () => {
      await Promise.resolve();
      steps.push("followUp");
    };

    await afterSuccess(saved, followUp, "wait")(event);
    steps.push("answered");

    expect(steps).toStrictEqual(["followUp", "answered"]);
  });
});
