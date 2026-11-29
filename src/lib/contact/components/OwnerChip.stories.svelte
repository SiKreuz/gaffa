<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { actIdSchema, festivalIdSchema, venueIdSchema } from "#lib/ids.js";

  import OwnerChip from "./OwnerChip.svelte";

  const { Story } = defineMeta({
    title: "Contact/OwnerChip",
    component: OwnerChip,
    args: {
      owner: {
        kind: "venue",
        id: venueIdSchema.parse("0195f0a4-7b3c-7d2e-9f10-2a3b4c5d6e7f"),
        name: "Kulturfabrik",
      },
    },
  });
</script>

<Story
  name="Venue"
  play={async ({ canvas, args }) => {
    await expect(canvas.getByRole("link", { name: args.owner.name })).toHaveAttribute(
      "href",
      `/venues/${args.owner.id}`,
    );
  }}
/>

<Story
  name="Band"
  args={{
    owner: {
      kind: "act",
      id: actIdSchema.parse("0195f0a4-7b3c-7d2e-9f10-aaaaaaaaaaaa"),
      name: "Neon Ferns",
    },
  }}
  play={async ({ canvas, args }) => {
    await expect(canvas.getByRole("link", { name: args.owner.name })).toHaveAttribute(
      "href",
      `/acts/${args.owner.id}`,
    );
  }}
/>

<Story
  name="Festival"
  args={{
    owner: {
      kind: "festival",
      id: festivalIdSchema.parse("0195f0a4-7b3c-7d2e-9f10-bbbbbbbbbbbb"),
      name: "Waldrock 2027",
    },
  }}
  play={async ({ canvas, args }) => {
    await expect(canvas.getByRole("link", { name: args.owner.name })).toHaveAttribute(
      "href",
      `/festivals/${args.owner.id}`,
    );
  }}
/>
