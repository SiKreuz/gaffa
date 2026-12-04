<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Truncate from "./Truncate.svelte";

  const { Story } = defineMeta({ title: "UI/Truncate" });

  const long = faker.lorem.words(20);
  const short = faker.lorem.word({ length: { min: 3, max: 6 } });
</script>

<Story
  name="Long"
  asChild
  play={async ({ canvas }) => {
    const text = canvas.getByText(long);
    await expect(text.clientHeight).toBeLessThan(30);
    await expect(text).toHaveAttribute("title", long);
  }}
>
  <div class="w-48"><Truncate>{long}</Truncate></div>
</Story>

<Story
  name="Short"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByText(short)).not.toHaveAttribute("title");
  }}
>
  <div class="w-48"><Truncate>{short}</Truncate></div>
</Story>
