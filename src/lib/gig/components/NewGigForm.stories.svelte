<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { addDays, todayIso } from "#lib/format.js";
  import { hiddenValue, shownDate } from "#lib/testing/dom.js";
  import { buildVenue } from "#lib/testing/fixtures.js";

  import NewGigForm from "./NewGigForm.svelte";

  const de = getIntlayer("NewGigForm", "de");
  const en = getIntlayer("NewGigForm", "en");
  const gigDate = addDays(todayIso(), 60);
  const invalid = faker.lorem.sentence();
  const sharedName = faker.company.name();
  const cologne = buildVenue({ name: sharedName, city: "Köln" });
  const bremen = buildVenue({ name: sharedName, city: "Bremen" });

  const { Story } = defineMeta({
    title: "Gig/NewGigForm",
    component: NewGigForm,
    args: { venues: [], answerDays: 14, request: null },
  });
</script>

<Story
  name="Request"
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("radio", { name: de.request })).toBeChecked();
    await userEvent.type(canvas.getByLabelText(de.when), gigDate);
    await expect(canvas.getByLabelText(de.answerBy)).toHaveValue(
      shownDate(addDays(todayIso(), 14)),
    );
    await expect(canvas.getByText(de.answerDaysHint({ count: 14 }))).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.createRequest })).toBeVisible();
  }}
/>

<Story
  name="Picks a venue"
  args={{ venues: [cologne, bremen] }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const where = canvas.getByRole("button", { name: de.where });
    await userEvent.click(where);
    await userEvent.click(canvas.getByRole("option", { name: new RegExp("Bremen", "u") }));

    await expect(where).toHaveTextContent("Bremen");
    await expect(hiddenValue(canvasElement, "venueId")).toBe(bremen.id);
  }}
/>

<Story
  name="Keeps the venue after a failed submit"
  args={{
    venues: [cologne, bremen],
    form: { errors: { venueId: invalid }, values: { venueId: cologne.id } },
  }}
  play={async ({ canvas, canvasElement }) => {
    const where = canvas.getByRole("button", { name: de.where });
    await expect(where).toHaveTextContent("Köln");
    await expect(where).toHaveAccessibleDescription(new RegExp(invalid, "u"));
    await expect(hiddenValue(canvasElement, "venueId")).toBe(cologne.id);
  }}
/>

<Story
  name="Answer date capped at the gig"
  play={async ({ canvas, userEvent }) => {
    const soon = addDays(todayIso(), 3);
    await userEvent.type(canvas.getByLabelText(de.when), soon);
    await expect(canvas.getByLabelText(de.answerBy)).toHaveValue(shownDate(soon));
  }}
/>

<Story
  name="Confirmed"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("radio", { name: de.confirmed }));
    await expect(canvas.queryByLabelText(de.answerBy)).not.toBeInTheDocument();
    await expect(canvas.getByText(de.confirmedHint)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.create })).toBeVisible();
  }}
/>

<Story
  name="Requested from the venue"
  args={{ request: { reminderDays: 2 } }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("radio", { name: de.requested }));
    await expect(canvas.queryByLabelText(de.answerBy)).not.toBeInTheDocument();
    await expect(canvas.getByText(de.requestedHint({ count: 2 }))).toBeVisible();
    await expect(canvas.queryByText(de.discordAsks)).not.toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: de.createRequested })).toBeVisible();
  }}
/>

<Story
  name="Failed submit keeps Angefragt"
  args={{ form: { errors: { venueId: invalid }, values: { status: "requested" } } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: de.requested })).toBeChecked();
  }}
/>

<Story
  name="No answer window"
  args={{ answerDays: null }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText(de.when), gigDate);
    await expect(canvas.getByLabelText(de.answerBy)).toHaveValue("");
    await expect(canvas.getByText(de.optional)).toBeVisible();
  }}
/>

<Story
  name="Discord asks and reminds"
  args={{ request: { reminderDays: 2 } }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText(de.when), gigDate);
    await expect(canvas.getByText(de.discordReminds({ count: 2 }))).toBeVisible();
  }}
/>

<Story
  name="Discord asks without an answer date"
  args={{ answerDays: null, request: { reminderDays: 2 } }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText(de.when), gigDate);
    await expect(canvas.getByText(de.discordAsks)).toBeVisible();
    await expect(canvas.queryByText(de.discordReminds({ count: 2 }))).toBeNull();
  }}
/>

<Story
  name="Discord asks"
  args={{ request: { reminderDays: null } }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByText(de.discordAsks)).toBeVisible();
    await userEvent.click(canvas.getByRole("radio", { name: de.confirmed }));
    await expect(canvas.queryByText(de.discordAsks)).not.toBeInTheDocument();
  }}
/>

<Story
  name="Invalid"
  args={{ form: { errors: { answerBy: invalid }, values: { status: "pending" } } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.answerBy)).toHaveAccessibleDescription(
      new RegExp(invalid, "u"),
    );
  }}
/>

<Story
  name="Failed submit keeps Schon fest"
  args={{ form: { errors: { venueId: invalid }, values: { status: "confirmed" } } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: de.confirmed })).toBeChecked();
    await expect(canvas.queryByLabelText(de.answerBy)).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: en.request })).toBeChecked();
    await expect(canvas.getByLabelText(en.answerBy)).toBeVisible();
    await expect(canvas.getByRole("radio", { name: en.requested })).toBeVisible();
  }}
/>
