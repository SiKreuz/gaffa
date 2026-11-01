<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, fn } from "storybook/test";

  import { buildGigBasics, buildMember, buildVenue } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";
  import { buildTourLeg } from "#lib/testing/tourFixtures.js";

  import GigHeader from "./GigHeader.svelte";

  const me = buildMember();
  const basics = buildGigBasics({ date: "2026-11-21" });
  const venue = buildVenue();
  const tourLeg = buildTourLeg();

  const { Story } = defineMeta({
    title: "Gig/GigHeader",
    component: GigHeader,
    args: {
      id: "019a0000-0000-7000-8000-000000000000",
      basics,
      venue,
      tourLeg: null,
      today: "2026-10-28",
      members: [me],
      rsvps: [],
      userId: me.id,
      editing: false,
      onedit: fn(),
    },
  });
</script>

<Story
  name="Default"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1, name: basics.title })).toBeVisible();
    await expect(canvas.getByText(`${venue.name}, ${venue.city}`)).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Dabei?" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Tagesplan" })).toBeVisible();
  }}
/>

<Story
  name="OnTour"
  args={{ tourLeg }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: tourLeg.tour.name })).toHaveAttribute(
      "href",
      `/tours/${tourLeg.tour.id}`,
    );
  }}
/>

<Story
  name="Editing"
  play={async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Gig bearbeiten" }));

    await expect(args.onedit).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Nur lesen")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Gig bearbeiten" })).toBeNull();
    await expect(canvas.getByRole("button", { name: "Zusage" })).toBeVisible();
  }}
/>
