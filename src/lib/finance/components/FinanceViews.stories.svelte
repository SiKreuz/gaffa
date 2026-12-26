<script module lang="ts">
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { asRole } from "#lib/testing/roles.js";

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
    const mine = canvas.getByRole("link", { name: de.mine });
    await expect(mine).toHaveAttribute("aria-current", "page");
    await expect(mine).toHaveAttribute("href", "/finances?view=mine");
    await expect(canvas.getByRole("link", { name: de.shares })).toHaveAttribute(
      "href",
      "/finances?view=shares",
    );
    await expect(canvas.getByRole("link", { name: de.settlements })).toHaveAttribute(
      "href",
      "/finances?view=settlements",
    );
  }}
/>

<Story
  name="Todo"
  args={{ view: "todo", todoOpen: 7 }}
  parameters={asRole("finance")}
  play={async ({ canvas }) => {
    const todo = canvas.getByRole("link", { name: `${de.todo} 7` });
    await expect(todo).toHaveAttribute("aria-current", "page");
    await expect(todo).toHaveAttribute("href", "/finances?view=todo");
  }}
/>

<Story
  name="TodoWithNothingOpen"
  args={{ view: "todo", todoOpen: 0 }}
  parameters={asRole("finance")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.todo })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.queryByText("0")).toBeNull();
  }}
/>

<Story
  name="KeepsScrollAndFocus"
  parameters={asRole("finance")}
  play={async ({ canvas }) => {
    for (const link of canvas.getAllByRole("link")) {
      await expect(link).toHaveAttribute("data-sveltekit-reset", "false");
    }
  }}
/>

<Story
  name="Member"
  args={{ todoOpen: null }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("link", { name: new RegExp(de.todo, "u") })).toBeNull();
    await expect(canvas.getAllByRole("link")).toHaveLength(3);
  }}
/>

<Story
  name="Crew"
  args={{ view: "shares" }}
  parameters={asRole("crew")}
  play={async ({ canvas }) => {
    await expect(canvas.getAllByRole("link")).toHaveLength(2);
    await expect(canvas.getByRole("link", { name: de.shares })).toHaveAttribute(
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
    await expect(canvas.getByRole("link", { name: en.shares })).toBeVisible();
  }}
/>

<Story
  name="ShortOnASmallPhone"
  args={{ view: "shares" }}
  parameters={asRole("viewer")}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("link", { name: de.sharesShort })).toBeVisible();
    await expect(canvas.getByRole("link", { name: de.mineShort })).toBeVisible();
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>
