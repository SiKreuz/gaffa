<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { atPath } from "#lib/testing/roles.js";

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
  args={{ view: "list" }}
  parameters={atPath("/?status=option&past=1", "viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: de.view })).toBeVisible();
    await expect(canvas.getByRole("link", { name: de.list })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: de.calendar })).toHaveAttribute(
      "href",
      "/?status=option&view=calendar",
    );
  }}
/>

<Story
  name="Calendar"
  args={{ view: "calendar" }}
  parameters={atPath("/?view=calendar&month=2026-11&status=option", "viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.calendar })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: de.list })).toHaveAttribute(
      "href",
      "/?status=option",
    );
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ view: "list" }}
  parameters={atPath("/", "viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: en.view })).toBeVisible();
    await expect(canvas.getByRole("link", { name: en.list })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: en.calendar })).toBeVisible();
  }}
/>
