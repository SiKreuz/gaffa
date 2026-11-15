<script lang="ts">
  import { setHeadingLevel } from "@gigorga/ui/headingLevel.js";
  import type { Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { GigSectionGroupId } from "../sections";

  let { id, children }: { id: GigSectionGroupId; children: Snippet } = $props();

  const content = useIntlayer("GigSectionGroup");

  setHeadingLevel(3);
</script>

<section
  id="group-{id}"
  aria-labelledby="group-{id}-title"
  class="flex scroll-mt-24 flex-col gap-3"
>
  <div class="flex flex-wrap items-baseline gap-x-3 pt-2">
    <h2 id="group-{id}-title" class="text-sm font-bold tracking-wider text-accent uppercase">
      {$content.groups[id].title}
    </h2>
    <p class="text-sm text-muted">{$content.groups[id].question}</p>
  </div>
  {@render children()}
</section>
