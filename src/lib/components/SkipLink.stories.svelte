<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import SkipLink from "./SkipLink.svelte";

  const de = getIntlayer("SkipLink", "de");
  const en = getIntlayer("SkipLink", "en");

  const { Story } = defineMeta({ title: "Components/SkipLink" });

  const other = faker.lorem.words(2);
</script>

<Story
  name="FirstTabShowsIt"
  asChild
  play={async ({ canvas, userEvent }) => {
    const link = canvas.getByRole("link", { name: de.skip });
    await expect(link.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(link.getBoundingClientRect().width).toBeGreaterThan(40);
    await expect(link).toHaveAttribute("href", "#main");
  }}
>
  <SkipLink />
  <button>{other}</button>
</Story>

<Story
  name="English"
  asChild
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: en.skip })).toBeInTheDocument();
  }}
>
  <SkipLink />
</Story>
