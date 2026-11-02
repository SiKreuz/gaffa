<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { atPath } from "#lib/testing/roles.js";

  import StatusFilter from "./StatusFilter.svelte";

  const counts = { inquiry: 1, option: 2, confirmed: 3, contracted: 0, played: 4, cancelled: 1 };

  const de = getIntlayer("StatusFilter", "de");
  const en = getIntlayer("StatusFilter", "en");

  const { Story } = defineMeta({
    title: "Gig/StatusFilter",
    component: StatusFilter,
    args: { filter: "option", counts },
  });
</script>

<Story
  name="Option"
  parameters={atPath("/?past=1&status=option", "editor")}
  play={async ({ canvas }) => {
    const option = canvas.getByRole("link", { name: "Option 2" });
    await expect(option).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("link", { name: `${de.all} 11` })).toHaveAttribute(
      "href",
      "/?past=1",
    );
    await expect(canvas.getByRole("link", { name: "Vertrag 0" })).toHaveAttribute(
      "href",
      "/?past=1&status=contracted",
    );
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  parameters={atPath("/?status=option", "editor")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: en.status })).toBeVisible();
    await expect(canvas.getByRole("link", { name: `${en.all} 11` })).toBeVisible();
    await expect(canvas.getByRole("link", { name: `${en.gigStatus.contracted} 0` })).toBeVisible();
  }}
/>
