<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import FinanceViews from "./FinanceViews.svelte";

  const de = getIntlayer("FinanceViews", "de");
  const en = getIntlayer("FinanceViews", "en");

  const { Story } = defineMeta({
    title: "Finance/FinanceViews",
    component: FinanceViews,
    args: { view: "mine" },
  });
</script>

<Story
  name="Mine"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.mine })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: de.everyone })).toHaveAttribute(
      "href",
      "/finances?view=all",
    );
  }}
/>

<Story
  name="Everyone"
  args={{ view: "all" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.everyone })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: en.views })).toBeVisible();
  }}
/>
