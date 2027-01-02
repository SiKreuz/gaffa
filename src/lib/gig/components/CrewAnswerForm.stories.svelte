<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, fn, waitFor } from "storybook/test";

  import { submittedActions } from "#lib/testing/dom.js";
  import { holdActions, onUpdate, setActionResult } from "#lib/testing/forms.js";
  import { fakeId } from "#lib/testing/ids.js";

  import CrewAnswerForm from "./CrewAnswerForm.svelte";

  const de = getIntlayer("CrewAnswerForm", "de");
  const en = getIntlayer("CrewAnswerForm", "en");
  const { notSaved } = getIntlayer("SaveFailed", "de");
  const { crewAnswerClosed } = getIntlayer("messages", "de").errors;
  const gigId = fakeId("gig");
  const reloaded = fn();

  const { Story } = defineMeta({
    title: "Gig/CrewAnswerForm",
    component: CrewAnswerForm,
    args: { gigId, title: "Waldrock", answer: null },
    beforeEach: () => {
      onUpdate(reloaded);
    },
  });
</script>

<Story
  name="Answers available"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const actions = submittedActions(canvasElement);
    await expect(
      canvas.getByRole("group", { name: de.question({ title: "Waldrock" }) }),
    ).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: de.yes }));

    await expect(actions[0]).toContain(`/gigs/${gigId}?/crewAnswer`);
    await expect(reloaded).toHaveBeenCalledExactlyOnceWith({ reset: false, navigate: false });
    await expect(canvas.getByRole("button", { name: de.yes })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }}
/>

<Story
  name="Says why the gig takes no answer any more"
  args={{ answer: "no" }}
  play={async ({ canvas, userEvent }) => {
    setActionResult({
      type: "failure",
      status: 400,
      data: { section: "rsvp", errors: { _: crewAnswerClosed }, values: {} },
    });

    await userEvent.click(canvas.getByRole("button", { name: de.yes }));

    await expect(await canvas.findByText(crewAnswerClosed)).toBeVisible();
    await expect(canvas.queryByText(notSaved)).toBeNull();
    await expect(canvas.getByRole("button", { name: de.no })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }}
/>

<Story
  name="Not saved"
  play={async ({ canvas, userEvent }) => {
    setActionResult({ type: "error", error: { status: 500, message: "500" } });

    await userEvent.click(canvas.getByRole("button", { name: de.yes }));

    await expect(await canvas.findByText(notSaved)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.yes })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  }}
/>

<Story
  name="Sends a changed mind while the first answer is saving"
  play={async ({ canvas, userEvent }) => {
    const { sent, release } = holdActions();

    await userEvent.click(canvas.getByRole("button", { name: de.yes }));
    await userEvent.click(canvas.getByRole("button", { name: de.no }));
    release();

    await waitFor(() => expect(sent.map((form) => form.get("answer"))).toEqual(["yes", "no"]));
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ answer: "no" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.no })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }}
/>
