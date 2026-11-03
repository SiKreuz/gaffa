<script lang="ts">
  import Button from "@gigorga/ui/Button.svelte";
  import { Navigation, Phone } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";

  import type { TimetableEntry } from "../gig.types";

  let {
    entry,
    minutes,
    navigationUrl,
    contact,
  }: {
    entry: TimetableEntry;
    minutes: number;
    navigationUrl: string | null;
    contact: { name: string; phone: string } | null;
  } = $props();

  const content = useIntlayer("NextUpCard");
  const format = useFormat();
</script>

<section
  aria-labelledby="next-up"
  class="flex flex-col gap-3 rounded-2xl bg-accent p-4 text-accent-contrast"
>
  <div class="flex items-end justify-between gap-3">
    <div class="flex flex-col">
      <h2 id="next-up" class="text-sm font-medium">
        {$content.upNext}{#if entry.fixed}{" · "}{$content.fixed}{/if}
      </h2>
      <p class="text-2xl font-bold tracking-tight">
        {entry.label || $content.timetableKind[entry.kind]}
        {entry.start}
      </p>
    </div>
    <p class="text-sm font-semibold">
      {$content.inDuration({ duration: format.duration(minutes) })}
    </p>
  </div>
  {#if navigationUrl || contact}
    <div class="grid grid-cols-2 gap-2">
      {#if navigationUrl}
        <Button href={navigationUrl} external variant="contrast" size="xl">
          <Navigation />
          {$content.navigation}
        </Button>
      {/if}
      {#if contact}
        <Button href="tel:{contact.phone}" variant="translucent" size="xl">
          <Phone />
          {$content.call({ name: contact.name })}
        </Button>
      {/if}
    </div>
  {/if}
</section>
