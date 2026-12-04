<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildAct } from "#lib/testing/actFixtures.js";
  import { buildFestivalSummary } from "#lib/testing/festivalFixtures.js";
  import { fakeId } from "#lib/testing/ids.js";

  import NewGigWhen from "./NewGigWhen.svelte";

  const de = getIntlayer("NewGigWhen", "de");
  const en = getIntlayer("NewGigWhen", "en");
  const dates = getIntlayer("RequestDates", "de");
  const days = getIntlayer("FestivalDays", "de");
  const act = buildAct();
  const tour = { id: fakeId("tour"), name: faker.music.album() };

  const { Story } = defineMeta({
    title: "Gig/NewGigWhen",
    component: NewGigWhen,
    args: {
      stage: "pending",
      to: "venue",
      festival: undefined,
      acts: [act],
      actId: null,
      options: [],
      venues: [],
      tours: [tour],
      errors: {},
    },
  });
</script>

<Story
  name="Offer"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.when })).toBeVisible();
    await expect(canvas.getByLabelText(dates.dateLabel({ number: 1 }))).toBeVisible();
    await expect(canvas.getByLabelText(de.tour)).toBeVisible();
    await expect(canvas.getByLabelText(de.name)).toHaveAccessibleDescription(de.nameHint.venue);
  }}
/>

<Story
  name="Request without a tour"
  args={{ stage: "requested" }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByLabelText(de.tour)).toBeNull();
  }}
/>

<Story
  name="Fixed gig in the past"
  args={{ stage: "confirmed" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.pastHint)).toBeVisible();
  }}
/>

<Story
  name="Support names the band"
  args={{ to: "act", actId: act.id }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.name)).toHaveAccessibleDescription(
      de.nameHint.act({ band: act.name }),
    );
  }}
/>

<Story
  name="Festival offer picks days"
  args={{ to: "festival", festival: buildFestivalSummary() }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: days.days })).toBeVisible();
    await expect(canvas.queryByLabelText(dates.dateLabel({ number: 1 }))).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.when })).toBeVisible();
  }}
/>
