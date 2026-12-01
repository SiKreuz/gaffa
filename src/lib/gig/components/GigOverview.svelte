<script lang="ts">
  import Card from "@gaffa/ui/Card.svelte";
  import type { ComponentProps } from "svelte";

  import type { GigSectionId } from "../sections";
  import GigDecision from "./GigDecision.svelte";
  import GigSectionNav from "./GigSectionNav.svelte";
  import GigSummaryBar from "./GigSummaryBar.svelte";

  let {
    decision,
    summary,
    filled,
  }: {
    decision: ComponentProps<typeof GigDecision>;
    summary: Omit<ComponentProps<typeof GigSummaryBar>, "rail">;
    filled: GigSectionId[];
  } = $props();
</script>

<aside
  class="contents xl:sticky xl:top-10 xl:col-start-2 xl:row-start-1 xl:flex xl:max-h-[calc(100dvh-5rem)] xl:flex-col xl:gap-5 xl:overflow-y-auto xl:pb-2"
>
  <div class="max-xl:order-2"><GigDecision {...decision} /></div>
  <Card padding="sm" class="hidden xl:block">
    <GigSummaryBar {...summary} rail />
  </Card>
  <div class="max-xl:order-4"><GigSectionNav {filled} /></div>
</aside>
