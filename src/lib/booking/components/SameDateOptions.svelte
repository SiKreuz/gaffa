<script lang="ts">
  import { resolve } from "$app/paths";
  import Card from "@gaffa/ui/Card.svelte";
  import CardBody from "@gaffa/ui/CardBody.svelte";
  import CardHeader from "@gaffa/ui/CardHeader.svelte";
  import { CalendarRange } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import StatusDot from "#lib/components/StatusDot.svelte";
  import { useFormat } from "#lib/i18n/context.js";

  import type { BookingOption } from "../booking.types";
  import { onOtherDays, optionPlace } from "../options";
  import OptionMoney from "./OptionMoney.svelte";

  let {
    date,
    openUntil,
    options,
  }: { date: string; openUntil: string | null; options: BookingOption[] } = $props();

  const content = useIntlayer("SameDateOptions");
  const format = useFormat();

  const title = $derived(
    openUntil === null
      ? $content.title({ date: format.dayMonthOf(date) }).value
      : $content.titleRange({ range: format.dayRange(date, openUntil) }).value,
  );

  function days(option: BookingOption): string {
    return option.openUntil === null
      ? format.dayMonthOf(option.date)
      : format.dayRange(option.date, option.openUntil);
  }
</script>

<Card as="section">
  <CardHeader {title} icon={CalendarRange} divider={false} />
  <CardBody class="flex flex-col gap-3">
    <ul class="flex flex-col divide-y divide-border">
      {#each options as option (option.id)}
        <li>
          <a
            href={resolve("/gigs/[id]", { id: option.id })}
            class="flex items-center justify-between gap-3 py-2 text-sm"
          >
            <span class="flex min-w-0 items-center gap-2">
              <StatusDot status={option.status} />
              {#if onOtherDays(option, { date, openUntil })}
                <span class="shrink-0 text-muted tabular-nums">{days(option)}</span>
              {/if}
              <span class="truncate font-medium">
                {optionPlace(option)}
              </span>
            </span>
            <OptionMoney {option} />
          </a>
        </li>
      {/each}
    </ul>
    <p class="text-sm text-muted">{$content.footnote}</p>
  </CardBody>
</Card>
