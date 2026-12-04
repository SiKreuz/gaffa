<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { addDays, todayIso } from "#lib/format.js";
  import type { VenueId } from "#lib/ids.js";
  import { buildBookingOption } from "#lib/testing/bookingFixtures.js";
  import { posted } from "#lib/testing/dom.js";
  import { buildVenue } from "#lib/testing/fixtures.js";

  import RequestDates from "./RequestDates.svelte";

  const de = getIntlayer("RequestDates", "de");
  const en = getIntlayer("RequestDates", "en");
  const busy = addDays(todayIso(), 60);
  const free = addDays(todayIso(), 67);
  const taken = addDays(todayIso(), 74);
  const confirmed = buildBookingOption({ date: taken, status: "confirmed" });
  const options = [
    buildBookingOption({ date: busy }),
    buildBookingOption({ date: busy, status: "pending" }),
    confirmed,
  ];
  const dateError = faker.lorem.sentence();
  const club = buildVenue();
  const hall = buildVenue();
  const fresh = buildVenue();
  const picker = getIntlayer("EntityPicker", "de");
  const blank = { date: "", venueId: null };
  const on = (date: string, venueId: VenueId | null = null) => ({ date, venueId });

  const { Story } = defineMeta({
    title: "Booking/RequestDates",
    component: RequestDates,
    args: { options, venues: [club, hall], dates: [blank] },
  });
</script>

<Story
  name="Other options on the date"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.type(canvas.getByLabelText(de.dateLabel({ number: 1 })), busy);
    await expect(canvas.getByText(de.otherOptions({ count: 2 }))).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: de.addDate }));
    await userEvent.type(canvas.getByLabelText(de.dateLabel({ number: 2 })), free);
    await expect(posted(canvasElement, "dates")).toStrictEqual([on(busy), on(free)]);
    await expect(canvas.getAllByText(de.otherOptions({ count: 2 }))).toHaveLength(1);
  }}
/>

<Story
  name="Confirmed on the date"
  args={{ dates: [on(taken)] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.confirmedOnDate({ title: confirmed.title }))).toBeVisible();
  }}
/>

<Story
  name="Remove a date"
  args={{ dates: [on(busy), on(free)] }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.removeDate({ number: 1 }) }));
    await expect(posted(canvasElement, "dates")).toStrictEqual([on(free)]);
    await expect(canvas.queryByRole("button", { name: de.removeDate({ number: 1 }) })).toBeNull();
  }}
/>

<Story
  name="Invalid"
  args={{ error: dateError }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(dateError)).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.hint.requested)).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.addDate })).toBeVisible();
  }}
/>

<Story
  name="No venue per date for a venue request"
  args={{ dates: [on(busy)] }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByLabelText(de.venueLabel({ number: 1 }))).toBeNull();
    await expect(canvas.queryByText(de.venueColumn)).toBeNull();
  }}
/>

<Story
  name="Support"
  args={{ support: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.supportHint.requested)).toBeVisible();
    await expect(canvas.queryByText(de.hint.requested)).not.toBeInTheDocument();
  }}
/>

<Story
  name="Support picks a venue per date"
  args={{ support: true, dates: [on(busy), on(free), on(taken, club.id)] }}
  globals={{ viewport: { value: "tablet" } }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByText(de.venueColumn)).toBeVisible();
    await userEvent.click(canvas.getByLabelText(de.venueLabel({ number: 2 })));
    await userEvent.click(
      canvas.getByRole("option", { name: new RegExp(RegExp.escape(hall.name), "u") }),
    );
    await expect(posted(canvasElement, "dates")).toStrictEqual([
      on(busy),
      on(free, hall.id),
      on(taken, club.id),
    ]);
  }}
/>

<Story
  name="Support keeps venues when a date is removed"
  args={{ support: true, dates: [on(busy, club.id), on(free, hall.id)] }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.removeDate({ number: 1 }) }));
    await expect(posted(canvasElement, "dates")).toStrictEqual([on(free, hall.id)]);
    await expect(canvas.getByLabelText(de.venueLabel({ number: 1 }))).toHaveTextContent(hall.name);
  }}
/>

<Story
  name="Support offers a venue created elsewhere"
  args={{ support: true, created: [fresh], dates: [on(busy, fresh.id)] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.venueLabel({ number: 1 }))).toHaveTextContent(fresh.name);
  }}
/>

<Story
  name="Support clears the venue of a date"
  args={{ support: true, dates: [on(busy, club.id)] }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: picker.clear }));
    await expect(posted(canvasElement, "dates")).toStrictEqual([on(busy)]);
  }}
/>

<Story
  name="Support on a phone"
  args={{ support: true, dates: [on(busy, club.id), on(free)] }}
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.venueColumn)).not.toBeVisible();
    await expect(canvas.getByLabelText(de.dateLabel({ number: 2 }))).toBeVisible();
    await expect(canvas.getByLabelText(de.venueLabel({ number: 2 }))).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.removeDate({ number: 2 }) })).toBeVisible();
  }}
/>

<Story
  name="Support in English"
  args={{ support: true, dates: [on(busy)] }}
  globals={{ locale: "en", viewport: { value: "tablet" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.supportHint.requested)).toBeVisible();
    await expect(canvas.getByText(en.venueColumn)).toBeVisible();
    await expect(canvas.getByLabelText(en.venueLabel({ number: 1 }))).toBeVisible();
  }}
/>

<Story
  name="Offer"
  args={{ stage: "pending" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.hint.pending)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.addDate })).toBeVisible();
  }}
/>

<Story
  name="Fixed gig on one date"
  args={{ stage: "confirmed", dates: [on(busy)] }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("group", { name: de.date })).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: de.date })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.addDate })).toBeNull();
    await expect(canvas.queryByText(de.hint.requested)).toBeNull();
    await expect(posted(canvasElement, "dates")).toStrictEqual([on(busy)]);
  }}
/>

<Story
  name="Fixed support gig"
  args={{ stage: "confirmed", support: true, dates: [on(busy)] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.singleSupportHint)).toBeVisible();
    await expect(canvas.getByLabelText(de.venueLabel({ number: 1 }))).toBeVisible();
  }}
/>
