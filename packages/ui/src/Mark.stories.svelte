<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { markSizes } from "./mark.js";
  import Mark from "./Mark.svelte";

  const { Story } = defineMeta({ title: "UI/Mark" });
</script>

{#snippet all()}
  <div class="flex flex-col gap-4">
    <div class="flex items-end gap-3">
      {#each markSizes as size (size)}
        <Mark {size} tile />
      {/each}
    </div>
    <div class="flex items-end gap-3 text-accent">
      {#each markSizes as size (size)}
        <Mark {size} />
      {/each}
    </div>
  </div>
{/snippet}

<Story
  name="Light"
  asChild
  play={async ({ canvasElement }) => {
    const marks = canvasElement.querySelectorAll("[data-slot=mark]");
    await expect(marks).toHaveLength(markSizes.length * 2);
    await expect(marks[0]).toHaveAttribute("aria-hidden", "true");
    await expect(marks[0]?.querySelector("rect")).not.toBeNull();
    await expect(marks[markSizes.length]?.querySelector("rect")).toBeNull();
  }}
>
  {@render all()}
</Story>

<Story
  name="Dark"
  asChild
  globals={{ theme: "dark" }}
  play={async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("[data-slot=mark]")).toHaveLength(
      markSizes.length * 2,
    );
  }}
>
  {@render all()}
</Story>
