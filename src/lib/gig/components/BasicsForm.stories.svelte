<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";
  import { userEvent as browserUserEvent } from "vitest/browser";

  import { submittedActions } from "#lib/testing/dom.js";
  import { buildGigBasics, buildVenue } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import BasicsForm from "./BasicsForm.svelte";

  const venue = buildVenue();
  const basics = buildGigBasics({ venueId: venue.id });
  const pending = buildGigBasics({ status: "pending", date: "2027-06-12", answerBy: "2027-05-17" });

  const de = getIntlayer("BasicsForm", "de");
  const en = getIntlayer("BasicsForm", "en");
  const { validation } = getIntlayer("messages", "de");
  const common = getIntlayer("common", "de");

  const { Story } = defineMeta({
    title: "Gig/BasicsForm",
    component: BasicsForm,
    args: { basics, venues: [venue], tours: [], errors: {}, onclose: fn() },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: de.title })).toHaveValue(basics.title);
    await expect(canvas.getByRole("combobox", { name: de.venue })).toHaveValue(venue.id);
    await expect(canvas.queryByRole("combobox", { name: common.status })).toBeNull();
    await expect(canvas.queryByLabelText(de.answerBy)).toBeNull();
  }}
/>

<Story
  name="Pending"
  args={{ basics: pending }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.answerBy)).toHaveValue(pending.answerBy);
    await expect(canvas.getByLabelText(de.answerBy)).toHaveAccessibleDescription(de.answerByHint);
  }}
/>

<Story
  name="PendingWithAnswerReminder"
  args={{ basics: pending, answerReminderDays: 2 }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.answerBy)).toHaveAccessibleDescription(
      `${de.answerByHint} ${de.answerByReminder({ count: 2 })}`,
    );
  }}
/>

<Story
  name="PendingWithoutAnswerBy"
  args={{ basics: { ...pending, answerBy: null } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.answerBy)).toHaveValue("");
  }}
/>

<Story
  name="InvalidAnswerBy"
  args={{ basics: pending, errors: { answerBy: validation.answerByAfterGig } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.answerBy)).toHaveAccessibleDescription(
      validation.answerByAfterGig,
    );
  }}
/>

<Story
  name="SaveCloses"
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: common.save }));
    await expect(args.onclose).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="EnterSaves"
  play={async ({ args, canvas, canvasElement }) => {
    const actions = submittedActions(canvasElement);
    await browserUserEvent.type(canvas.getByRole("textbox", { name: de.title }), "{Enter}");
    await expect(actions).toStrictEqual(["?/basics"]);
    await expect(args.onclose).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { title: validation.titleRequired } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(validation.titleRequired)).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: de.title })).toBeDisabled();
    await expect(canvas.queryByRole("button", { name: de.deleteGig })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: en.title })).toHaveValue(basics.title);
    await expect(canvas.getByRole("option", { name: en.gigType[basics.type] })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: en.deleteGig })).toBeVisible();
  }}
/>
