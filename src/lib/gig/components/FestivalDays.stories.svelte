<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { formatter } from "#lib/format.js";
  import { posted } from "#lib/testing/dom.js";
  import { buildFestivalSummary } from "#lib/testing/festivalFixtures.js";

  import FestivalDays from "./FestivalDays.svelte";

  const de = getIntlayer("FestivalDays", "de");
  const en = getIntlayer("FestivalDays", "en");
  const shown = formatter("de");
  const festival = buildFestivalSummary({ startDate: "2027-06-11", endDate: "2027-06-13" });
  const day = (date: string) => ({ date, venueId: null });
  const error = faker.lorem.sentence();

  const { Story } = defineMeta({
    title: "Gig/FestivalDays",
    component: FestivalDays,
    args: { festival, stage: "pending" },
  });
</script>

<Story
  name="An offer takes several days"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: shown.date("2027-06-11") }));
    await userEvent.click(canvas.getByRole("button", { name: shown.date("2027-06-13") }));

    await expect(canvas.getByRole("button", { name: shown.date("2027-06-13") })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(posted(canvasElement, "dates")).toStrictEqual([
      day("2027-06-11"),
      day("2027-06-13"),
    ]);
  }}
/>

<Story
  name="A second click drops a day"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const friday = canvas.getByRole("button", { name: shown.date("2027-06-11") });
    await userEvent.click(friday);
    await userEvent.click(friday);

    await expect(friday).toHaveAttribute("aria-pressed", "false");
    await expect(posted(canvasElement, "dates")).toStrictEqual([]);
  }}
/>

<Story
  name="A fixed gig takes one day"
  args={{ stage: "confirmed" }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole("group", { name: de.day })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: shown.date("2027-06-11") }));
    await userEvent.click(canvas.getByRole("button", { name: shown.date("2027-06-12") }));

    await expect(posted(canvasElement, "dates")).toStrictEqual([day("2027-06-12")]);
  }}
/>

<Story
  name="Without a festival"
  args={{ festival: undefined }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.pickFestival)).toBeVisible();
    await expect(canvas.queryByRole("button")).toBeNull();
  }}
/>

<Story
  name="Invalid"
  args={{ error }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(error)).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: en.days })).toBeVisible();
    await expect(canvas.getByText(en.hint)).toBeVisible();
  }}
/>
