<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { addDays, todayIso } from "#lib/format.js";
  import { buildBookingOption } from "#lib/testing/bookingFixtures.js";
  import { posted } from "#lib/testing/dom.js";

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

  const { Story } = defineMeta({
    title: "Booking/RequestDates",
    component: RequestDates,
    args: { options, dates: [""] },
  });
</script>

<Story
  name="Other options on the date"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.type(canvas.getByLabelText(de.dateLabel({ number: 1 })), busy);
    await expect(canvas.getByText(de.otherOptions({ count: 2 }))).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: de.addDate }));
    await userEvent.type(canvas.getByLabelText(de.dateLabel({ number: 2 })), free);
    await expect(posted(canvasElement, "dates")).toStrictEqual([busy, free]);
    await expect(canvas.getAllByText(de.otherOptions({ count: 2 }))).toHaveLength(1);
  }}
/>

<Story
  name="Confirmed on the date"
  args={{ dates: [taken] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.confirmedOnDate({ title: confirmed.title }))).toBeVisible();
  }}
/>

<Story
  name="Remove a date"
  args={{ dates: [busy, free] }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.removeDate({ number: 1 }) }));
    await expect(posted(canvasElement, "dates")).toStrictEqual([free]);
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
    await expect(canvas.getByText(en.hint)).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.addDate })).toBeVisible();
  }}
/>

<Story
  name="Support"
  args={{ support: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.supportHint)).toBeVisible();
    await expect(canvas.queryByText(de.hint)).not.toBeInTheDocument();
  }}
/>

<Story
  name="Support in English"
  args={{ support: true }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.supportHint)).toBeVisible();
  }}
/>
