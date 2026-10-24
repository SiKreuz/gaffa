<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import OutboundLink from "./OutboundLink.svelte";

  const { Story } = defineMeta({ title: "Components/OutboundLink" });
</script>

<Story
  name="Default"
  asChild
  play={async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Website" });
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "external noopener noreferrer");
  }}
>
  <OutboundLink href="https://example.org" class="text-accent">Website</OutboundLink>
</Story>
