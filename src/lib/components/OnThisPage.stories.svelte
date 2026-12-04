<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import OnThisPage from "./OnThisPage.svelte";

  const de = getIntlayer("OnThisPage", "de");
  const en = getIntlayer("OnThisPage", "en");

  const [first, second, third] = faker.helpers.uniqueArray(() => faker.lorem.word(), 3);
  const long = faker.lorem.words(8);
  const groups = [
    {
      title: faker.lorem.word(),
      items: [
        { id: "first", label: first ?? "", filled: true },
        { id: "second", label: second ?? "", filled: false },
      ],
    },
    { items: [{ id: "third", label: third ?? "" }] },
  ];

  const { Story } = defineMeta({
    title: "Components/OnThisPage",
    component: OnThisPage,
    args: { groups, active: "first" },
  });
</script>

<Story
  name="Default"
  play={async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: de.onThisPage });
    await expect(nav).toBeVisible();
    await expect(canvas.getByText(groups[0]?.title ?? "")).toBeVisible();
    await expect(canvas.getByRole("link", { name: first })).toHaveAttribute(
      "aria-current",
      "location",
    );
    await expect(canvas.getByRole("link", { name: first })).toHaveAttribute("href", "#first");
    await expect(
      canvas.getByRole("link", { name: new RegExp(`^${second}\\s*, ${de.empty}$`, "u") }),
    ).toBeVisible();
    await expect(canvas.getByRole("link", { name: third })).toHaveAttribute("href", "#third");
  }}
/>

<Story
  name="LongLabelWraps"
  asChild
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("link", { name: long })).toBeVisible();
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
>
  <div class="w-56"><OnThisPage groups={[{ items: [{ id: "long", label: long }] }]} /></div>
</Story>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: en.onThisPage })).toBeVisible();
    await expect(
      canvas.getByRole("link", { name: new RegExp(`^${second}\\s*, ${en.empty}$`, "u") }),
    ).toBeVisible();
  }}
/>
