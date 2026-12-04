<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { formatter } from "#lib/format.js";
  import { asRole } from "#lib/testing/roles.js";

  import ClosedBanner from "./ClosedBanner.svelte";

  const by = faker.person.firstName();
  const reason = faker.lorem.sentence();
  const at = new Date("2027-04-20T10:00:00Z");
  const date = formatter("de").date("2027-04-20");

  const de = getIntlayer("ClosedBanner", "de");
  const en = getIntlayer("ClosedBanner", "en");

  const { Story } = defineMeta({
    title: "Gig/ClosedBanner",
    component: ClosedBanner,
    args: { status: "declined", closure: { at, by, reason } },
  });
</script>

<Story
  name="Declined"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.status.declined)).toBeVisible();
    await expect(canvas.getByText(`am ${date} von ${by}`)).toBeVisible();
    await expect(canvas.getByText(`Grund: ${reason}`)).toBeVisible();
    const reopen = canvas.getByRole("button", { name: de.reopen });
    await expect(reopen.closest("form")).toHaveAttribute("action", "?/reopen");
  }}
/>

<Story
  name="ClosedRequest"
  args={{ outcome: "withdrawn" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.status.declined)).toBeVisible();
    await expect(canvas.getByText(de.outcome.venue.withdrawn)).toBeVisible();
  }}
/>

<Story
  name="VenueDeclined"
  args={{ outcome: "venueDeclined" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.outcome.venue.venueDeclined)).toBeVisible();
  }}
/>

<Story
  name="BandDeclined"
  args={{ outcome: "venueDeclined", asked: "act" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.outcome.act.venueDeclined)).toBeVisible();
    await expect(canvas.queryByText(de.outcome.venue.venueDeclined)).toBeNull();
  }}
/>

<Story
  name="CancelledWithoutReason"
  args={{ status: "cancelled", closure: { at, by: null, reason: "" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.status.cancelled)).toBeVisible();
    await expect(canvas.getByText(`am ${date}`)).toBeVisible();
    await expect(canvas.queryByText(/^Grund:/u)).toBeNull();
  }}
/>

<Story
  name="WithoutRecord"
  args={{ status: "cancelled", closure: null }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.status.cancelled)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.reopen })).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.status.declined)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.reopen })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.status.declined)).toBeVisible();
    await expect(canvas.getByText(`on Tue, 04/20/2027 by ${by}`)).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.reopen })).toBeVisible();
  }}
/>
