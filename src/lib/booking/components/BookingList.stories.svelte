<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildBookingOption } from "#lib/testing/bookingFixtures.js";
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

  const de = getIntlayer("BookingList", "de");
  const en = getIntlayer("BookingList", "en");
  const row = getIntlayer("BookingRow", "de");

  const { Story } = defineMeta({
    title: "Booking/BookingList",
    component: BookingList,
    args: { groups: byDate, passed: [], options: [halle, kantine, zollhaus], today },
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
    const section = heading.closest("section");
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
