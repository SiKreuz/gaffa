<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { displayStatuses } from "#lib/enums.js";

  import StatusChip from "./StatusChip.svelte";

  const { Story } = defineMeta({ title: "Components/StatusChip" });

  const de = getIntlayer("StatusChip", "de");
  const en = getIntlayer("StatusChip", "en");
</script>

<Story
  name="AllStatuses"
  asChild
  play={async ({ canvas }) => {
    for (const status of displayStatuses) {
      await expect(canvas.getByText(de.status[status])).toBeVisible();
    }
    await expect(canvas.getByText(de.status.cancelled).closest("del")).not.toBeNull();
  }}
>
  <div class="flex flex-wrap gap-4">
    {#each displayStatuses as status (status)}
      <StatusChip {status} />
    {/each}
  </div>
</Story>

<Story
  name="English"
  globals={{ locale: "en" }}
  asChild
  play={async ({ canvas }) => {
    for (const status of displayStatuses) {
      await expect(canvas.getByText(en.status[status])).toBeVisible();
    }
  }}
>
  <div class="flex flex-wrap gap-4">
    {#each displayStatuses as status (status)}
      <StatusChip {status} />
    {/each}
  </div>
</Story>
