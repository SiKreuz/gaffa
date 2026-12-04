<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildTimetableEntry } from "#lib/testing/fixtures.js";

  import NextUpCard from "./NextUpCard.svelte";

  const entry = buildTimetableEntry({ kind: "getin", start: "16:00", fixed: true });
  const contact = { name: faker.person.firstName(), phone: faker.phone.number() };
  const navigationUrl = faker.internet.url();

  const de = getIntlayer("NextUpCard", "de");
  const en = getIntlayer("NextUpCard", "en");

  const { Story } = defineMeta({
    title: "Gig/NextUpCard",
    component: NextUpCard,
    args: { entry, minutes: 80, navigationUrl, contact },
  });
</script>

<Story
  name="GetIn"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: `${de.upNext} · ${de.fixed}` })).toBeVisible();
    await expect(canvas.getByText("Get-in 16:00")).toBeVisible();
    await expect(canvas.getByText("in 1 h 20 min")).toBeVisible();
    await expect(canvas.getByRole("link", { name: de.navigation })).toHaveAttribute(
      "href",
      navigationUrl,
    );
    await expect(canvas.getByRole("link", { name: `${contact.name} anrufen` })).toHaveAttribute(
      "href",
      `tel:${contact.phone}`,
    );
  }}
/>

<Story
  name="WithoutLinks"
  args={{ navigationUrl: null, contact: null }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("link")).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: `${en.upNext} · ${en.fixed}` })).toBeVisible();
    await expect(canvas.getByText("in 1 h 20 min")).toBeVisible();
    await expect(canvas.getByRole("link", { name: en.navigation })).toBeVisible();
    await expect(canvas.getByRole("link", { name: `Call ${contact.name}` })).toBeVisible();
  }}
/>
