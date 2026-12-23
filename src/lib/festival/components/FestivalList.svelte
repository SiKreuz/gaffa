<script lang="ts">
  import { resolve } from "$app/paths";
  import Card from "@gaffa/ui/Card.svelte";
  import { ChevronRight } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { todayIso } from "#lib/format.js";
  import { useFormat } from "#lib/i18n/context.js";

  import { festivalLabel, festivalsByYear, isPastFestival } from "../festival";
  import type { FestivalSummary } from "../festival.types";

  let { festivals }: { festivals: FestivalSummary[] } = $props();

  const content = useIntlayer("FestivalList");
  const format = useFormat();
  const groups = $derived(festivalsByYear(festivals));
  const today = todayIso();
</script>

{#each groups as group (group.year)}
  <section aria-labelledby="year-{group.year}" class="flex flex-col gap-2">
    <h2 id="year-{group.year}" class="px-1 text-sm font-semibold text-muted tabular-nums">
      {group.year}
    </h2>
    <Card as="ul" divided>
      {#each group.festivals as festival (festival.id)}
        <li>
          <a
            href={resolve("/festivals/[id]", { id: festival.id })}
            class="flex items-center gap-4 px-5 py-3.5 hover:bg-surface-2"
          >
            <span class="w-24 flex-none text-sm font-medium tabular-nums">
              {format.dayRange(festival.startDate, festival.endDate)}
            </span>
            <span class="min-w-0 flex-1">
              <span class={["block font-medium", isPastFestival(festival, today) && "text-muted"]}>
                {festivalLabel(festival)}
              </span>
              {#if festival.city}<span class="block text-sm text-muted">{festival.city}</span>{/if}
            </span>
            <ChevronRight class="size-4 text-muted" />
          </a>
        </li>
      {/each}
    </Card>
  </section>
{:else}
  <p class="text-sm text-muted">{$content.empty}</p>
{/each}
