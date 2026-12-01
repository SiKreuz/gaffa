<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Kbd from "./Kbd.svelte";

  const { Story } = defineMeta({ title: "UI/Kbd" });
</script>

<Story
  name="Default"
  asChild
  play={async ({ canvasElement }) => {
    const key = canvasElement.querySelector("kbd");
    await expect(key).toHaveTextContent("Esc");
    await expect(key).toBeVisible();
    await expect(key).toHaveAttribute("aria-hidden", "true");
  }}
>
  <Kbd>Esc</Kbd>
</Story>
