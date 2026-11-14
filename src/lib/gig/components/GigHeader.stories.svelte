<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import { buildGigBasics, buildMember, buildVenue } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";
  import { buildTourLeg } from "#lib/testing/tourFixtures.js";

  import GigHeader from "./GigHeader.svelte";

  const me = buildMember();
  const basics = buildGigBasics({ date: "2026-11-21" });
  const venue = buildVenue();
  const tourLeg = buildTourLeg();

  const de = getIntlayer("GigHeader", "de");
  const discord = getIntlayer("DiscordStatus", "de");
  const en = getIntlayer("GigHeader", "en");

  const { Story } = defineMeta({
    title: "Gig/GigHeader",
    component: GigHeader,
    args: {
      id: "019a0000-0000-7000-8000-000000000000",
      basics,
      invoiceStatus: "open",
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
    await expect(canvas.getByRole("link", { name: de.daysheet })).toBeVisible();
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
    await userEvent.click(canvas.getByRole("button", { name: de.editGig }));

    await expect(args.onedit).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.readOnly)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.editGig })).toBeNull();
    await expect(canvas.getByRole("button", { name: "Zusage" })).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.readOnly)).toBeVisible();
    await expect(canvas.getByRole("link", { name: en.daysheet })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Yes" })).toBeVisible();
  }}
/>

<Story
  name="Discord reminded"
  args={{
    basics: buildGigBasics({ status: "confirmed" }),
    discordReminderDays: 7,
    announcedAt: new Date("2026-11-14T09:00:00Z"),
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("In Discord erinnert am Sa. 14.11.2026")).toBeVisible();
    await expect(canvas.getByRole("button", { name: discord.resend })).toBeVisible();
  }}
/>

<Story
  name="Discord planned"
  args={{
    basics: buildGigBasics({ status: "confirmed", date: "2099-06-20" }),
    discordReminderDays: 3,
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Discord-Erinnerung am Mi. 17.06.2099")).toBeVisible();
  }}
/>

<Story
  name="Discord not set up"
  args={{ basics: buildGigBasics({ status: "confirmed" }), announcedAt: new Date() }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: discord.resend })).toBeNull();
  }}
/>
