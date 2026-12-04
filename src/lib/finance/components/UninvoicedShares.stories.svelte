<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildPerson } from "#lib/testing/financeFixtures.js";

  import UninvoicedShares from "./UninvoicedShares.svelte";

  const de = getIntlayer("UninvoicedShares", "de");
  const en = getIntlayer("UninvoicedShares", "en");

  const jonas = buildPerson({ name: "Jonas B." });
  const people = [
    { person: jonas, amount: 400 },
    { person: buildPerson({ name: "Mia" }), amount: 12.5 },
  ];

  const { Story } = defineMeta({
    title: "Finance/UninvoicedShares",
    component: UninvoicedShares,
    args: { people },
  });
</script>

<Story
  name="People"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.title)).toBeVisible();
    await expect(canvas.getByText(/^400,00\s€$/u)).toBeVisible();
    await expect(canvas.getByText(/Jonas B\./u)).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.title)).toBeVisible();
  }}
/>

<Story
  name="LongNamesOnAPhone"
  args={{
    people: [1, 2, 3].map(() => ({
      person: buildPerson({ name: faker.lorem.words(4) }),
      amount: 1234.56,
    })),
  }}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvasElement }) => {
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>
