<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Link from "./Link.svelte";

  const { Story } = defineMeta({ title: "UI/Link" });
</script>

<Story
  name="Variants"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "In den Einstellungen" })).toHaveAttribute(
      "href",
      "/settings",
    );
    await expect(canvas.getByRole("link", { name: "Website" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Venue" })).toBeVisible();
  }}
>
  <div class="flex flex-col gap-2 text-sm">
    <p>Trag das <Link href="/settings">In den Einstellungen</Link> ein.</p>
    <Link href="/venue" variant="accent">Website</Link>
    <Link href="/venue" variant="quiet" muted>Venue</Link>
  </div>
</Story>

<Story
  name="External"
  asChild
  play={async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Karte" });
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "external noopener noreferrer");
  }}
>
  <Link href="https://maps.example.org" variant="quiet" external>Karte</Link>
</Story>

<Story
  name="Unsafe href"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("link")).toBeNull();
    await expect(canvas.getByText("Website")).toBeVisible();
    await expect(canvas.getByText("Ticketshop")).toBeVisible();
  }}
>
  <div class="flex flex-col gap-2 text-sm">
    <p><Link href="javascript:alert(1)">Website</Link></p>
    <p><Link href="javascript:alert(1)" external>Ticketshop</Link></p>
  </div>
</Story>
