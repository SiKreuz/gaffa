<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Avatar from "./Avatar.svelte";
  import AvatarStack from "./AvatarStack.svelte";

  const { Story } = defineMeta({ title: "UI/AvatarStack" });

  const initials = faker.helpers.uniqueArray(
    () => faker.string.alpha({ length: 2, casing: "upper" }),
    4,
  );
</script>

<Story
  name="Overlaps"
  asChild
  play={async ({ canvasElement }) => {
    const avatars = [...canvasElement.querySelectorAll("[data-slot=avatar]")].map((avatar) =>
      avatar.getBoundingClientRect(),
    );
    await expect(avatars).toHaveLength(4);
    for (const [index, avatar] of avatars.slice(1).entries()) {
      await expect(avatar.left).toBeLessThan(avatars[index]?.right ?? 0);
    }
  }}
>
  <AvatarStack>
    {#each initials as initial (initial)}
      <Avatar src={null} initials={initial} ringed />
    {/each}
  </AvatarStack>
</Story>
