<script lang="ts">
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import MetaItem from "@gaffa/ui/MetaItem.svelte";
  import MetaLine from "@gaffa/ui/MetaLine.svelte";
  import { ArrowRight } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useLocale } from "#lib/i18n/context.js";

  import { dueLabel } from "../checklist";
  import type { DueSummary } from "../checklist.types";

  let { due, today }: { due: DueSummary; today: string } = $props();

  const content = useIntlayer("DueTasksStrip");
  const locale = useLocale();
</script>

{#if due.next !== null || due.overdue > 0 || due.soon > 0}
  <Card
    as="section"
    aria-label={$content.label}
    padding="sm"
    class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm"
  >
    {#if due.overdue > 0}
      <Badge tone="danger" class="font-semibold">{$content.overdue({ count: due.overdue })}</Badge>
    {/if}
    {#if due.soon > 0}
      <Badge tone="warning" class="font-semibold">{$content.soon({ count: due.soon })}</Badge>
    {/if}
    {#if due.next}
      <MetaLine class="order-last basis-full text-muted sm:order-none sm:flex-1 sm:basis-0">
        <MetaItem
          >{$content.next} <span class="font-medium text-text">{due.next.label}</span></MetaItem
        >
        <MetaItem>{due.next.gigTitle}</MetaItem>
        <MetaItem>{dueLabel(due.next.dueDate, today, locale.current)}</MetaItem>
      </MetaLine>
    {/if}
    <Link
      href={resolve("/tasks")}
      variant="accent"
      class="ml-auto inline-flex items-center gap-1 pointer-coarse:min-h-11"
    >
      {$content.all}
      <ArrowRight class="size-3.5" aria-hidden="true" />
    </Link>
  </Card>
{/if}
