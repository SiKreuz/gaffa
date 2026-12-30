<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import GigNote from "./GigNote.svelte";

  const de = getIntlayer("GigNote", "de");
  const en = getIntlayer("GigNote", "en");
  const note = faker.lorem.sentence();
  const secondLine = faker.lorem.sentence();

  const { Story } = defineMeta({
    title: "Gig/GigNote",
    component: GigNote,
    args: { notes: note },
  });
</script>

<Story
  name="Default"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.notes)).toBeVisible();
    await expect(canvas.getByText(note)).toBeVisible();
  }}
/>

<Story
  name="With line breaks"
  args={{ notes: `${note}\n${secondLine}` }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("definition").innerText).toBe(`${note}\n${secondLine}`);
  }}
/>

<Story
  name="Empty"
  args={{ notes: "" }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.notes)).toBeNull();
    await expect(canvas.queryByRole("definition")).toBeNull();
  }}
/>

<Story
  name="Long link on a phone"
  args={{ notes: `https://example.com/${faker.string.alpha(120)}` }}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvasElement }) => {
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.notes)).toBeVisible();
  }}
/>
