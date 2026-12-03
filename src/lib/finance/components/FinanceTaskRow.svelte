<script lang="ts">
  import { resolve } from "$app/paths";
  import ColumnListRow from "@gaffa/ui/ColumnListRow.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import type { Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { FinanceTask } from "../finance.types";

  let { task, meta }: { task: FinanceTask; meta?: Snippet } = $props();

  const content = useIntlayer("FinanceTaskRow");

  const link = $derived.by(() => {
    if (task.kind === "settleGig") {
      return {
        href: `${resolve("/gigs/[id]", { id: task.gig.id })}#settlement`,
        label: $content.settleGig.value,
      };
    }
    if (task.kind === "settleTour") {
      return {
        href: `${resolve("/tours/[id]", { id: task.tour.id })}#settlement`,
        label: $content.settleTour({ name: task.tour.name }).value,
      };
    }
    return {
      href: `${resolve("/finances")}?view=todo`,
      label: $content.todo({ count: task.open }).value,
    };
  });
</script>

<ColumnListRow class="flex flex-wrap items-start gap-x-3 gap-y-1 py-1.5 pl-8 text-sm lg:pl-0">
  <span class="hidden lg:block"></span>
  <Link href={link.href} variant="quiet" class="min-w-0 flex-1">{link.label}</Link>
  {#if meta}
    <span class="min-w-0 basis-full lg:basis-auto">{@render meta()}</span>
    <span></span>
  {/if}
</ColumnListRow>
