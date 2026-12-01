<script lang="ts">
  import Link from "@gaffa/ui/Link.svelte";
  import MetaItem from "@gaffa/ui/MetaItem.svelte";
  import MetaLine from "@gaffa/ui/MetaLine.svelte";

  import { useFormat } from "#lib/i18n/context.js";

  import type { OpenTask } from "../checklist.types";

  let { gig, href }: { gig: OpenTask["gig"]; href: string } = $props();

  const format = useFormat();
</script>

<Link {href} variant="quiet" class="block min-w-0 text-xs text-muted lg:text-sm">
  <MetaLine truncate>
    <MetaItem class="tabular-nums">{format.date(gig.date)}</MetaItem>
    {#if gig.city}<MetaItem>{gig.city}</MetaItem>{/if}
    <MetaItem class="text-text">{gig.title}</MetaItem>
  </MetaLine>
</Link>
