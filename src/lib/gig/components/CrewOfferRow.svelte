<script lang="ts">
  import { resolve } from "$app/paths";
  import { Clock } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import StatusChip from "#lib/components/StatusChip.svelte";
  import { useFormat } from "#lib/i18n/context.js";

  import type { CrewOffer } from "../crewOffer.types";
  import CrewAnswerForm from "./CrewAnswerForm.svelte";

  let { offer }: { offer: CrewOffer } = $props();

  const content = useIntlayer("CrewOfferRow");
  const format = useFormat();
</script>

<div
  class="relative grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-2 px-4 py-3.5 transition-colors hover:bg-surface-2 sm:grid-cols-[5.5rem_minmax(0,1fr)_auto]"
>
  <time datetime={offer.date} class="text-sm font-semibold tabular-nums">
    {format.date(offer.date)}
  </time>
  <div class="flex min-w-0 flex-col gap-0.5">
    <a
      href={resolve("/gigs/[id]", { id: offer.id })}
      class="truncate font-semibold after:absolute after:inset-0"
    >
      {offer.title}
    </a>
    {#if offer.venue}
      <span class="truncate text-sm text-muted">
        {[offer.venue.name, offer.venue.city].filter(Boolean).join(", ")}
      </span>
    {/if}
    {#if offer.status === "pending"}
      <span class="text-sm text-muted">{$content.bandUndecided}</span>
    {/if}
    <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
      <StatusChip status={offer.status} />
      {#if offer.getIn}
        <span class="flex items-center gap-1.5 tabular-nums">
          <Clock class="size-3.5 text-muted" />
          <span class="sr-only">{$content.getIn}</span>
          {offer.getIn}
        </span>
      {:else if offer.showTime}
        <span class="flex items-center gap-1.5 tabular-nums">
          <Clock class="size-3.5 text-muted" />
          <span>{$content.show}</span>
          <span>{offer.showTime}</span>
        </span>
      {/if}
    </div>
  </div>
  <div class="relative col-span-full sm:col-span-1">
    <CrewAnswerForm gigId={offer.id} title={offer.title} answer={offer.answer} />
  </div>
</div>
