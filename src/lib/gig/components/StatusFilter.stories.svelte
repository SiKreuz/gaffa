<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import StatusFilter from "./StatusFilter.svelte";

  const counts = { inquiry: 1, option: 2, confirmed: 3, contracted: 0, played: 4, cancelled: 1 };

  const de = getIntlayer("StatusFilter", "de");
  const en = getIntlayer("StatusFilter", "en");

  const { Story } = defineMeta({
    title: "Gig/StatusFilter",
    component: StatusFilter,
    args: { query: { status: "option", view: "list", month: null, past: true }, counts },
  });
</script>

<Story
  name="Option"
  play={async ({ canvas }) => {
    const option = canvas.getByRole("link", { name: "Option 2" });
    await expect(option).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("link", { name: `${de.all} 11` })).toHaveAttribute(
      "href",
      "/?past=1",
    );
    await expect(canvas.getByRole("link", { name: "Vertrag 0" })).toHaveAttribute(
      "href",
      "/?status=contracted&past=1",
    );
    for (const link of canvas.getAllByRole("link")) {
      await expect(link).toHaveAttribute("data-sveltekit-noscroll");
      await expect(link).toHaveAttribute("data-sveltekit-keepfocus");
    }
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: en.status })).toBeVisible();
    await expect(canvas.getByRole("link", { name: `${en.all} 11` })).toBeVisible();
    await expect(canvas.getByRole("link", { name: `${en.gigStatus.contracted} 0` })).toBeVisible();
  }}
/>
