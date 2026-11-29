<script lang="ts">
  import { resolve } from "$app/paths";
  import Link from "@gaffa/ui/Link.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { FinanceTask } from "../finance.types";

  let { task }: { task: FinanceTask } = $props();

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
      href: resolve("/finances/payouts"),
      label: $content.payouts({ count: task.people }).value,
    };
  });
</script>

<div class="flex items-start gap-3 py-1.5 pl-8 text-sm">
  <Link href={link.href} variant="quiet">{link.label}</Link>
</div>
