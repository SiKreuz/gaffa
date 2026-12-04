<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { avatarSizes } from "./avatar.js";
  import Avatar from "./Avatar.svelte";

  const { Story } = defineMeta({ title: "UI/Avatar" });

  const tones = ["accent", "success", "danger", "open"] as const;
  const initials = faker.string.alpha({ length: 2, casing: "upper" });
  const picture =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
  const brokenPicture = "data:image/png;base64,AAAA";
</script>

<Story
  name="Initials"
  asChild
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(initials)).toBeVisible();
    await expect(canvasElement.querySelector("img")).toBeNull();
  }}
>
  <Avatar src={null} {initials} />
</Story>

<Story
  name="Picture"
  asChild
  play={async ({ canvas, canvasElement }) => {
    const image = canvasElement.querySelector("img");
    await expect(image).toBeVisible();
    await expect(image).toHaveAttribute("src", picture);
    await expect(canvas.queryByText(initials)).toBeNull();
  }}
>
  <Avatar src={picture} {initials} />
</Story>

<Story
  name="Missing picture"
  asChild
  play={async ({ canvas, canvasElement }) => {
    await expect(await canvas.findByText(initials)).toBeVisible();
    await expect(canvasElement.querySelector("img")).toBeNull();
  }}
>
  <Avatar src={brokenPicture} {initials} />
</Story>

<Story
  name="Tones and sizes"
  asChild
  play={async ({ canvasElement }) => {
    const avatars = [...canvasElement.querySelectorAll("[data-slot=avatar]")];
    await expect(avatars).toHaveLength(avatarSizes.length * tones.length * 2);
    for (const avatar of avatars) {
      await expect(avatar).toBeVisible();
    }
  }}
>
  <div class="flex flex-col gap-3">
    {#each avatarSizes as size (size)}
      <div class="flex items-center gap-3">
        {#each tones as tone (tone)}
          <Avatar {size} {tone} src={null} {initials} />
          <Avatar {size} {tone} src={picture} {initials} />
        {/each}
      </div>
    {/each}
  </div>
</Story>
