<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Link from "./Link.svelte";

  const { Story } = defineMeta({ title: "UI/Link" });

  const inline = faker.lorem.words(1);
  const accent = faker.lorem.words(2);
  const quiet = faker.lorem.words(3);
  const external = faker.lorem.words(4);
  const unsafe = faker.lorem.words(5);
  const unsafeExternal = faker.lorem.words(6);
  const sentence = faker.lorem.sentence();
</script>

<Story
  name="Variants"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: inline })).toHaveAttribute("href", "/settings");
    await expect(canvas.getByRole("link", { name: accent })).toBeVisible();
    await expect(canvas.getByRole("link", { name: quiet })).toBeVisible();
  }}
>
  <div class="flex flex-col gap-2 text-sm">
    <p>{sentence} <Link href="/settings">{inline}</Link>.</p>
    <Link href="/venue" variant="accent">{accent}</Link>
    <Link href="/venue" variant="quiet" muted>{quiet}</Link>
  </div>
</Story>

<Story
  name="External"
  asChild
  play={async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: external });
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "external noopener noreferrer");
  }}
>
  <Link href="https://maps.example.org" variant="quiet" external>{external}</Link>
</Story>

<Story
  name="Unsafe href"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("link")).toBeNull();
    await expect(canvas.getByText(unsafe)).toBeVisible();
    await expect(canvas.getByText(unsafeExternal)).toBeVisible();
  }}
>
  <div class="flex flex-col gap-2 text-sm">
    <p><Link href="javascript:alert(1)">{unsafe}</Link></p>
    <p><Link href="javascript:alert(1)" external>{unsafeExternal}</Link></p>
  </div>
</Story>
