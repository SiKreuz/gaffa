<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, waitFor, within } from "storybook/test";

  import { setActionResult } from "#lib/testing/forms.js";
  import { fakeId } from "#lib/testing/ids.js";

  import CloseRequestDialog from "./CloseRequestDialog.svelte";

  const gigId = fakeId("gig");
  const de = getIntlayer("CloseRequestDialog", "de");
  const en = getIntlayer("CloseRequestDialog", "en");

  const { Story } = defineMeta({
    title: "Booking/CloseRequestDialog",
    component: CloseRequestDialog,
    args: { open: true },
  });
</script>

<Story
  name="Default"
  play={async ({ canvas, userEvent }) => {
    const dialog = canvas.getByRole("dialog", { name: de.title });
    await expect(dialog).toBeVisible();
    await expect(dialog.querySelector("form")).toHaveAttribute("action", "?/closeRequest");
    await expect(canvas.getByRole("radio", { name: de.outcome.venue.venueDeclined })).toBeChecked();
    await userEvent.click(canvas.getByRole("radio", { name: de.outcome.venue.noAnswer }));
    await expect(canvas.getByRole("radio", { name: de.outcome.venue.noAnswer })).toBeChecked();
    await userEvent.type(canvas.getByRole("textbox", { name: de.note }), "Zweimal gemailt");
    await userEvent.click(canvas.getByRole("button", { name: de.submit }));
    await expect(dialog).not.toBeVisible();
  }}
/>

<Story
  name="Withdraw"
  args={{ outcome: "withdrawn" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: de.outcome.venue.withdrawn })).toBeChecked();
    await expect(canvas.getByText(de.outcomeHint.withdrawn.venue)).toBeVisible();
  }}
/>

<Story
  name="ForGig"
  args={{ gigId }}
  play={async ({ canvas }) => {
    const form = canvas.getByRole("dialog", { name: de.title }).querySelector("form");
    await expect(form?.querySelector('input[type="hidden"][name="id"]')).toHaveValue(gigId);
  }}
/>

<Story
  name="Back"
  play={async ({ canvas, userEvent }) => {
    const dialog = canvas.getByRole("dialog", { name: de.title });
    await userEvent.click(canvas.getByRole("button", { name: de.back }));
    await expect(dialog).not.toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("dialog", { name: en.title })).toBeVisible();
    await expect(canvas.getByRole("radio", { name: en.outcome.venue.withdrawn })).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.submit })).toBeVisible();
  }}
/>

<Story
  name="Failed"
  beforeEach={() => {
    setActionResult({
      type: "failure",
      status: 400,
      data: {
        section: "request",
        errors: { _: "Diese Anfrage ist nicht mehr offen." },
        values: {},
      },
    });
  }}
  play={async ({ canvas, userEvent }) => {
    const dialog = canvas.getByRole("dialog", { name: de.title });
    await userEvent.click(canvas.getByRole("button", { name: de.submit }));
    await waitFor(() =>
      expect(within(dialog).getByRole("alert")).toHaveTextContent(
        "Diese Anfrage ist nicht mehr offen.",
      ),
    );
    await expect(dialog).toBeVisible();
  }}
/>

<Story
  name="Band"
  args={{ kind: "act" }}
  play={async ({ canvas }) => {
    const declined = canvas.getByRole("radio", { name: de.outcome.act.venueDeclined });
    await expect(declined).toBeChecked();
    await expect(declined).toHaveAccessibleDescription(de.outcomeHint.venueDeclined.act);
    await expect(canvas.getByText(de.outcomeHint.withdrawn.act)).toBeVisible();
    await expect(canvas.getByText(de.outcomeHint.noAnswer)).toBeVisible();
  }}
/>

<Story
  name="Band in English"
  args={{ kind: "act" }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: en.outcome.act.venueDeclined })).toBeVisible();
    await expect(canvas.getByText(en.outcomeHint.withdrawn.act)).toBeVisible();
  }}
/>

<Story
  name="NotSaved"
  beforeEach={() => {
    setActionResult({ type: "error", error: { status: 500, message: faker.lorem.sentence() } });
  }}
  play={async ({ canvas, userEvent }) => {
    const dialog = canvas.getByRole("dialog");
    await userEvent.click(canvas.getByRole("button", { name: de.submit }));
    await expect(
      await within(dialog).findByText(getIntlayer("SaveFailed", "de").notSaved),
    ).toBeVisible();
    await expect(dialog).toBeVisible();
  }}
/>
