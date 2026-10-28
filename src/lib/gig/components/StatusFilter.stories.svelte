<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { atPath } from "#lib/testing/roles.js";

  import StatusFilter from "./StatusFilter.svelte";

  const counts = { inquiry: 1, option: 2, confirmed: 3, contracted: 0, played: 4, cancelled: 1 };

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
    await expect(canvas.getByRole("link", { name: "Alle 11" })).toHaveAttribute("href", "/?past=1");
    await expect(canvas.getByRole("link", { name: "Vertrag 0" })).toHaveAttribute(
      "href",
      "/?past=1&status=contracted",
    );
  }}
/>
