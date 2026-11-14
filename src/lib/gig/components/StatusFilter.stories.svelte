<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import StatusFilter from "./StatusFilter.svelte";

  const counts = { pending: 2, confirmed: 7, declined: 0, cancelled: 2 };

  const de = getIntlayer("StatusFilter", "de");
  const en = getIntlayer("StatusFilter", "en");

  const { Story } = defineMeta({
    title: "Gig/StatusFilter",
    component: StatusFilter,
    args: { query: { status: "pending", view: "list", month: null, past: true }, counts },
  });
</script>

<Story
  name="Pending"
  play={async ({ canvas }) => {
    const pending = canvas.getByRole("link", { name: "Anfrage 2" });
    await expect(pending).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("link", { name: `${de.all} 11` })).toHaveAttribute(
      "href",
      "/?past=1",
    );
    await expect(canvas.getByRole("link", { name: "Abgelehnt 0" })).toHaveAttribute(
      "href",
      "/?status=declined&past=1",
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
    await expect(canvas.getByRole("link", { name: `${en.gigStatus.declined} 0` })).toBeVisible();
  }}
/>
