<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { gigStatuses } from "#lib/enums.js";

  import StatusFilter from "./StatusFilter.svelte";

  const counts = { requested: 4, pending: 2, confirmed: 7, declined: 3, cancelled: 2 };

  const de = getIntlayer("StatusFilter", "de");
  const en = getIntlayer("StatusFilter", "en");

  const { Story } = defineMeta({
    title: "Gig/StatusFilter",
    component: StatusFilter,
    args: { query: { statuses: ["confirmed"], past: false }, counts },
  });
</script>

<Story
  name="Default"
  play={async ({ canvas }) => {
    const confirmed = canvas.getByRole("link", { name: "Bestätigt 7" });
    await expect(confirmed).toHaveAttribute("aria-current", "true");
    await expect(confirmed).toHaveAttribute("href", "/");
    await expect(canvas.getByRole("link", { name: "Angebot 2" })).not.toHaveAttribute(
      "aria-current",
    );
    await expect(canvas.getByRole("link", { name: "Angebot 2" })).toHaveAttribute(
      "href",
      "/?status=pending%2Cconfirmed",
    );
    const order = canvas.getAllByRole("link").map((link) => link.textContent?.trim() ?? "");
    await expect(order[0]).toMatch(new RegExp(`^${de.all}\\s*18`, "u"));
    await expect(order[1]).toMatch(/^Bestätigt/u);
    await expect(order.at(-1)).toMatch(/^Abgelehnt/u);
    for (const link of canvas.getAllByRole("link")) {
      await expect(link).toHaveAttribute("data-sveltekit-noscroll");
      await expect(link).toHaveAttribute("data-sveltekit-keepfocus");
    }
  }}
/>

<Story
  name="AllSelectsEveryStatus"
  play={async ({ canvas }) => {
    const all = canvas.getByRole("link", { name: `${de.all} 18` });
    await expect(all).not.toHaveAttribute("aria-current");
    await expect(all).toHaveAttribute(
      "href",
      "/?status=requested%2Cpending%2Cconfirmed%2Cdeclined%2Ccancelled",
    );
  }}
/>

<Story
  name="AllSelected"
  args={{ query: { statuses: [...gigStatuses], past: true } }}
  play={async ({ canvas }) => {
    const all = canvas.getByRole("link", { name: `${de.all} 18` });
    await expect(all).toHaveAttribute("aria-current", "true");
    await expect(all).toHaveAttribute("href", "/?past=1");
    await expect(canvas.getByRole("link", { name: "Abgelehnt 3" })).toHaveAttribute(
      "aria-current",
      "true",
    );
  }}
/>

<Story
  name="Several"
  args={{ query: { statuses: ["pending", "confirmed"], past: false } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Angebot 2" })).toHaveAttribute("href", "/");
    await expect(canvas.getByRole("link", { name: "Bestätigt 7" })).toHaveAttribute(
      "href",
      "/?status=pending",
    );
  }}
/>

<Story
  name="LastOneFallsBack"
  args={{ query: { statuses: ["pending"], past: false } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Angebot 2" })).toHaveAttribute("href", "/");
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: en.status })).toBeVisible();
    await expect(canvas.getByRole("link", { name: `${en.all} 18` })).toBeVisible();
    await expect(canvas.getByRole("link", { name: `${en.gigStatus.declined} 3` })).toBeVisible();
  }}
/>
