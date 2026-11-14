<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import ViewSwitch from "./ViewSwitch.svelte";

  const de = getIntlayer("ViewSwitch", "de");
  const en = getIntlayer("ViewSwitch", "en");

  const { Story } = defineMeta({
    title: "Gig/ViewSwitch",
    component: ViewSwitch,
  });
</script>

<Story
  name="List"
  args={{ query: { status: "pending", view: "list", month: null, past: true } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: de.view })).toBeVisible();
    await expect(canvas.getByRole("link", { name: de.list })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: de.calendar })).toHaveAttribute(
      "href",
      "/?status=pending&view=calendar",
    );
    for (const link of canvas.getAllByRole("link")) {
      await expect(link).toHaveAttribute("data-sveltekit-noscroll");
      await expect(link).toHaveAttribute("data-sveltekit-keepfocus");
    }
  }}
/>

<Story
  name="Calendar"
  args={{ query: { status: "pending", view: "calendar", month: "2026-11", past: false } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.calendar })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: de.list })).toHaveAttribute(
      "href",
      "/?status=pending",
    );
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ query: { status: null, view: "list", month: null, past: false } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: en.view })).toBeVisible();
    await expect(canvas.getByRole("link", { name: en.list })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: en.calendar })).toBeVisible();
  }}
/>
