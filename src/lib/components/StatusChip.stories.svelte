<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { gigStatuses } from "#lib/labels.js";
  import type { GigStatus } from "#lib/labels.js";

  import StatusChip from "./StatusChip.svelte";

  const statuses = Object.keys(gigStatuses) as GigStatus[];

  const { Story } = defineMeta({ title: "Components/StatusChip" });

  const en = getIntlayer("StatusChip", "en");
</script>

<Story
  name="AllStatuses"
  asChild
  play={async ({ canvas }) => {
    for (const label of Object.values(gigStatuses)) {
      await expect(canvas.getByText(label)).toBeVisible();
    }
    await expect(canvas.getByText(gigStatuses.cancelled).closest("del")).not.toBeNull();
  }}
>
  <div class="flex flex-wrap gap-4">
    {#each statuses as status (status)}
      <StatusChip {status} />
    {/each}
  </div>
</Story>

<Story
  name="English"
  globals={{ locale: "en" }}
  asChild
  play={async ({ canvas }) => {
    for (const status of statuses) {
      await expect(canvas.getByText(en.status[status])).toBeVisible();
    }
  }}
>
  <div class="flex flex-wrap gap-4">
    {#each statuses as status (status)}
      <StatusChip {status} />
    {/each}
  </div>
</Story>
