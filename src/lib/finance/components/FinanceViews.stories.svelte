<script module lang="ts">
  import { overflowing } from "@gaffa/ui/overflow.js";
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
    await expect(canvas.getByRole("link", { name: de.mine })).toHaveAttribute("href", "/finances");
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
  name="Payouts"
  args={{ view: "payouts" }}
  play={async ({ canvas }) => {
    const payouts = canvas.getByRole("link", { name: de.payouts });
    await expect(payouts).toHaveAttribute("aria-current", "page");
    await expect(payouts).toHaveAttribute("href", "/finances/payouts");
  }}
/>

<Story
  name="Settlements"
  args={{ view: "settlements" }}
  play={async ({ canvas }) => {
    const settlements = canvas.getByRole("link", { name: de.settlements });
    await expect(settlements).toHaveAttribute("aria-current", "page");
    await expect(settlements).toHaveAttribute("href", "/finances?view=settlements");
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: en.views })).toBeVisible();
  }}
/>

<Story
  name="PayoutsOnASmallPhone"
  args={{ view: "payouts" }}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("link", { name: de.payouts })).toBeVisible();
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>
