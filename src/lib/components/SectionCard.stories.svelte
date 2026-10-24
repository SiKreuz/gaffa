<script module lang="ts">
  import { Settings } from "@lucide/svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import SectionCard from "./SectionCard.svelte";

  const { Story } = defineMeta({ title: "Components/SectionCard" });
</script>

<Story
  name="Default"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Band" })).toBeVisible();
    await expect(canvas.getByText("Größe und Spritpreise")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Hinzufügen" })).toBeVisible();
  }}
>
  <SectionCard id="band" title="Band" icon={Settings} description="Größe und Spritpreise">
    {#snippet actions()}
      <button type="button" class="btn h-8 btn-ghost px-3">Hinzufügen</button>
    {/snippet}
    <p class="text-sm">Vier Leute, zwei Autos.</p>
  </SectionCard>
</Story>
