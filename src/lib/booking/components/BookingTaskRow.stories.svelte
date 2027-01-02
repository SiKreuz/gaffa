<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildBookingTask, buildEngineerOutTask } from "#lib/testing/bookingFixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import BookingTaskRow from "./BookingTaskRow.svelte";

  const today = "2027-02-10";
  const followUp = buildBookingTask({ venue: "Halle 7", dueDate: "2027-02-06", level: "overdue" });
  const tellVenue = buildBookingTask({
    kind: "tellVenue",
    venue: "Club Kantine",
    dueDate: null,
    level: "soon",
  });

  const engineerOut = buildEngineerOutTask(["Kim"]);

  const de = getIntlayer("BookingTaskRow", "de");
  const en = getIntlayer("BookingTaskRow", "en");

  const { Story } = defineMeta({
    title: "Booking/BookingTaskRow",
    component: BookingTaskRow,
    args: { task: followUp, today },
  });
</script>

<Story
  name="FollowUp"
  play={async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Nachfassen bei Halle 7" });
    await expect(link).toHaveAttribute("href", `/gigs/${followUp.gig.id}#request`);
    const done = canvas.getByRole("button", { name: de.done({ task: "Nachfassen bei Halle 7" }) });
    const form = done.closest("form");
    await expect(form).toHaveAttribute("action", "?/followedUp");
    await expect(form?.querySelector('input[name="id"]')).toHaveValue(followUp.gig.id);
    await expect(canvas.getByText("seit 4 Tagen")).toBeVisible();
  }}
/>

<Story
  name="TellVenue"
  args={{ task: tellVenue }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: "Absage an Club Kantine schicken" }),
    ).toBeVisible();
    const done = canvas.getByRole("button", { name: /Absage an Club Kantine schicken/u });
    await expect(done.closest("form")).toHaveAttribute("action", "?/venueTold");
  }}
/>

<Story
  name="EngineerOut"
  args={{ task: engineerOut }}
  play={async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: de.engineerOut({ names: "Kim" }) });
    await expect(link).toHaveAttribute("href", `/gigs/${engineerOut.gig.id}#tech`);
    await expect(canvas.queryByRole("button")).toBeNull();
  }}
/>

<Story
  name="ByGig"
  args={{ grouped: true }}
  play={async ({ canvas }) => {
    const done = canvas.getByRole("button", { name: /Nachfassen bei Halle 7/u });
    await expect(done.closest("form")).toHaveAttribute("action", "?group=gig&/followedUp");
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Nachfassen bei Halle 7" })).toBeVisible();
    await expect(canvas.queryByRole("button")).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Follow up with Halle 7" })).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: en.done({ task: "Follow up with Halle 7" }) }),
    ).toBeVisible();
  }}
/>
