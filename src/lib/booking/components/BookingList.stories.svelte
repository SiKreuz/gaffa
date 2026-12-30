<script module lang="ts">
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildBookingOption } from "#lib/testing/bookingFixtures.js";
  import { buildMember } from "#lib/testing/fixtures.js";
  import { fakeId } from "#lib/testing/ids.js";

  import type { BookingGroup } from "../options";
  import BookingList from "./BookingList.svelte";

  const today = "2026-11-21";
  const halle = buildBookingOption({
    date: "2027-03-13",
    venue: { name: "Halle 7", city: "Leipzig" },
  });
  const kantine = buildBookingOption({
    date: "2027-03-13",
    venue: { name: "Club Kantine", city: "Augsburg" },
  });
  const zollhaus = buildBookingOption({
    date: "2027-04-09",
    venue: { name: "Zollhaus", city: "Passau" },
  });
  const passed = buildBookingOption({
    date: "2026-11-14",
    venue: { name: "Posthalle", city: "Würzburg" },
  });
  const running = buildBookingOption({ date: "2026-11-19", openUntil: "2026-11-22" });
  const confirmed = { id: fakeId("gig"), title: "Stadtfest Landshut" };
  const byDate: BookingGroup[] = [
    {
      key: halle.date,
      title: halle.date,
      date: halle.date,
      until: null,
      venue: null,
      options: [halle, kantine],
      confirmed: null,
    },
    {
      key: zollhaus.date,
      title: zollhaus.date,
      date: zollhaus.date,
      until: null,
      venue: null,
      options: [zollhaus],
      confirmed,
    },
  ];
  const byVenue: BookingGroup[] = [
    {
      key: "Zollhaus",
      title: "Zollhaus",
      date: null,
      until: null,
      venue: zollhaus.venue,
      options: [zollhaus],
      confirmed: null,
    },
  ];

  const [ana, ben, cem] = [buildMember(), buildMember(), buildMember()];
  const members = [ana, ben, cem];
  const answered = buildBookingOption({
    date: "2027-05-08",
    status: "pending",
    venue: {
      name: "Kulturzentrum Alte Feuerwache am Hauptbahnhof – Großer Saal",
      city: "Freiburg",
    },
    rsvps: [
      { userId: ana.id, answer: "yes", answeredBy: null },
      { userId: ben.id, answer: "no", answeredBy: null },
    ],
  });
  const wideGroups: BookingGroup[] = [
    ...byDate,
    {
      key: answered.date,
      title: answered.date,
      date: answered.date,
      until: null,
      venue: null,
      options: [answered],
      confirmed: null,
    },
  ];
  const rsvp = getIntlayer("RsvpAvatars", "de");

  const de = getIntlayer("BookingList", "de");
  const en = getIntlayer("BookingList", "en");
  const row = getIntlayer("BookingRow", "de");

  const { Story } = defineMeta({
    title: "Booking/BookingList",
    component: BookingList,
    args: { groups: byDate, passed: [], options: [halle, kantine, zollhaus], members, today },
  });
</script>

<Story
  name="ByDate"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Samstag, 13. März 2027" })).toBeVisible();
    await expect(canvas.getByText("2 Optionen · in 16 Wochen")).toBeVisible();
    await expect(canvas.getByText("1 Option · in 19 Wochen")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Halle 7 · Leipzig" })).toBeVisible();
    await expect(canvas.getByText(de.confirmed)).toBeVisible();
    await expect(canvas.getByRole("link", { name: confirmed.title })).toHaveAttribute(
      "href",
      `/gigs/${confirmed.id}`,
    );
  }}
/>

<Story
  name="RunningFestival"
  args={{
    groups: [
      {
        key: running.date,
        title: running.date,
        date: running.date,
        until: running.openUntil,
        venue: null,
        options: [running],
        confirmed: null,
      },
    ],
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(`1 Option · ${de.running}`)).toBeVisible();
  }}
/>

<Story
  name="VenueYesOffersTheSameDate"
  play={async ({ canvas, userEvent }) => {
    const [first] = canvas.getAllByRole("button", { name: row.venueYes.venue });
    if (first) {
      await userEvent.click(first);
    }
    await expect(canvas.getByRole("dialog", { name: "Halle 7 sagt zu" })).toBeVisible();
    await expect(canvas.getByRole("checkbox", { name: /^Club Kantine · Augsburg/u })).toBeChecked();
    await expect(canvas.queryByRole("checkbox", { name: /^Zollhaus/u })).toBeNull();
  }}
/>

<Story
  name="ByVenue"
  args={{ groups: byVenue }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Zollhaus · Passau" })).toBeVisible();
    await expect(canvas.getByText("1 Option")).toBeVisible();
  }}
/>

<Story
  name="DatePassed"
  args={{ passed: [passed] }}
  play={async ({ canvas }) => {
    const heading = canvas.getByRole("heading", { name: de.passed });
    await expect(heading).toBeVisible();
    const section = heading.closest("li");
    await expect(section).toHaveTextContent("Posthalle · Würzburg");
    await expect(section).not.toHaveTextContent("Halle 7");
  }}
/>

<Story
  name="OnlyPassed"
  args={{ groups: [], passed: [passed] }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.empty)).toBeNull();
    await expect(canvas.getByRole("heading", { name: de.passed })).toBeVisible();
  }}
/>

<Story
  name="Empty"
  args={{ groups: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.empty)).toBeVisible();
  }}
/>

<Story
  name="Phone"
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Sa 13. März · 2 Optionen" })).toBeVisible();
    await expect(canvas.getByText(de.confirmedShort)).toBeVisible();
  }}
/>

<Story
  name="English"
  args={{ passed: [passed] }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("2 options · in 16 weeks")).toBeVisible();
    await expect(canvas.getByText(en.confirmed)).toBeVisible();
    await expect(canvas.getByRole("heading", { name: en.passed })).toBeVisible();
  }}
/>

<Story
  name="ColumnsAcrossCardsOnADesktop"
  args={{ groups: wideGroups, options: [halle, kantine, zollhaus, answered] }}
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvas, canvasElement }) => {
    const answers = canvas.getAllByRole("button", {
      name: new RegExp(String(rsvp.showAnswers({ count: ".+" })), "u"),
    });
    await expect(answers.length).toBe(4);
    const lefts = answers.map((button) => Math.round(button.getBoundingClientRect().left));
    await expect(new Set(lefts).size).toBe(1);
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>
