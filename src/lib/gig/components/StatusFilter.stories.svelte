<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import StatusFilter from "./StatusFilter.svelte";

  const counts = { requested: 4, pending: 2, confirmed: 7, declined: 3, cancelled: 2 };

  const de = getIntlayer("StatusFilter", "de");
  const en = getIntlayer("StatusFilter", "en");

  const { Story } = defineMeta({
    title: "Gig/StatusFilter",
    component: StatusFilter,
    args: { query: { status: "pending", past: true }, counts },
  });
</script>

<Story
  name="Pending"
  play={async ({ canvas }) => {
    const pending = canvas.getByRole("link", { name: "Angebot 2" });
    await expect(pending).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("link", { name: `${de.all} 11` })).toHaveAttribute(
      "href",
      "/?past=1",
    );
    await expect(canvas.getByRole("link", { name: "Abgelehnt 3" })).toHaveAttribute(
      "href",
      "/?status=declined&past=1",
    );
    const order = canvas.getAllByRole("link").map((link) => link.textContent?.trim() ?? "");
    await expect(order[1]).toMatch(/^Angefragt\s*4/u);
    await expect(canvas.getByRole("link", { name: "Angefragt 4" })).toHaveAttribute(
      "href",
      "/?status=requested&past=1",
    );
    await expect(order.at(-1)).toMatch(/^Abgelehnt/u);
    await expect(order.at(-2)).toMatch(/^Abgesagt/u);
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
    await expect(canvas.getByRole("link", { name: `${en.gigStatus.declined} 3` })).toBeVisible();
  }}
/>
