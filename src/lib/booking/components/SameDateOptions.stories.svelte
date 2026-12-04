<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildBookingOption } from "#lib/testing/bookingFixtures.js";

  import SameDateOptions from "./SameDateOptions.svelte";

  const date = "2027-03-14";
  const kantine = buildBookingOption({
    date,
    venue: { name: "Club Kantine", city: "Augsburg" },
    net: 800,
  });
  const schlachthof = buildBookingOption({
    date,
    status: "pending",
    venue: { name: "Schlachthof Süd", city: "Würzburg" },
    dealType: "fixedFee",
    fee: 1400,
  });

  const onThird = buildBookingOption({ date: "2027-07-03" });
  const overTwoDays = buildBookingOption({
    date: "2027-07-05",
    openUntil: "2027-07-06",
    status: "pending",
  });

  const de = getIntlayer("SameDateOptions", "de");
  const en = getIntlayer("SameDateOptions", "en");

  const { Story } = defineMeta({
    title: "Booking/SameDateOptions",
    component: SameDateOptions,
    args: { date, openUntil: null, options: [kantine, schlachthof] },
  });
</script>

<Story
  name="Default"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Weitere Optionen am 14.03." })).toBeVisible();
    const link = canvas.getByRole("link", { name: /Club Kantine · Augsburg/u });
    await expect(link).toHaveAttribute("href", `/gigs/${kantine.id}`);
    await expect(canvas.getByText(/^≈ 800\s€$/u)).toBeVisible();
    await expect(canvas.getByText(/^1\.400\s€ fix$/u)).toBeVisible();
    await expect(canvas.getByText(de.footnote)).toBeVisible();
    await expect(canvas.queryByText("14.03.")).toBeNull();
  }}
/>

<Story
  name="Open festival day"
  args={{ date: "2027-07-02", openUntil: "2027-07-11", options: [onThird, overTwoDays] }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { name: "Weitere Optionen im Zeitraum 02.–11.07." }),
    ).toBeVisible();
    const third = canvas.getByRole("link", { name: /^03\.07\. /u });
    await expect(third).toHaveAttribute("href", `/gigs/${onThird.id}`);
    const twoDays = canvas.getByRole("link", { name: /^05\.–06\.07\. /u });
    await expect(twoDays).toHaveAttribute("href", `/gigs/${overTwoDays.id}`);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.footnote)).toBeVisible();
  }}
/>
