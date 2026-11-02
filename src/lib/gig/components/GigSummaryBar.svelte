<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";

  import type { TimetableEntry } from "../gig.types";

  let {
    timetable,
    tripKm,
    net,
    perPerson,
    roundTrip,
  }: {
    timetable: TimetableEntry[];
    tripKm: number | null;
    net: number | null;
    perPerson: number | null;
    roundTrip: boolean;
  } = $props();

  const content = useIntlayer("GigSummaryBar");
  const format = useFormat();

  const entry = (kind: TimetableEntry["kind"]) =>
    timetable.find((row) => row.kind === kind && row.start !== "");

  const cells = $derived.by(() => {
    const departure = entry("departure");
    const getIn = entry("getin");
    const show = entry("show");
    return [
      {
        id: "departure",
        label: $content.timetableKind.departure,
        value: departure?.start,
        note: "",
        fixed: departure?.fixed,
      },
      {
        id: "getin",
        label: $content.timetableKind.getin,
        value: getIn?.start,
        note: getIn?.fixed ? $content.agreed : "",
        fixed: getIn?.fixed,
      },
      {
        id: "show",
        label: $content.timetableKind.show,
        value: show?.start,
        note: show?.end ? $content.until({ time: show.end }) : "",
        fixed: show?.fixed,
      },
      {
        id: "distance",
        label: $content.distance,
        value: tripKm === null ? undefined : `${format.number(Math.round(tripKm))} km`,
        note: tripKm !== null && roundTrip ? $content.roundTrip : "",
        fixed: false,
      },
      {
        id: "net",
        label: $content.net,
        value: net === null ? undefined : format.money(net),
        note: perPerson === null ? "" : $content.perPerson({ amount: format.money(perPerson) }),
        fixed: false,
      },
    ];
  });
</script>

<dl
  class="grid grid-cols-2 gap-2 sm:grid-cols-5 sm:gap-0 sm:divide-x sm:divide-border sm:overflow-hidden sm:rounded-xl sm:border sm:border-border sm:bg-surface"
>
  {#each cells as cell (cell.id)}
    <div
      class={[
        "flex flex-col gap-0.5 rounded-xl border border-border bg-surface px-4 py-3 sm:rounded-none sm:border-0",
        cell.id === "net" && "col-span-2 sm:col-span-1",
      ]}
    >
      <dt class="text-xs font-medium text-muted">{cell.label}</dt>
      <dd class={["text-2xl font-bold tabular-nums", cell.fixed && "text-accent"]}>
        {cell.value ?? "–"}
      </dd>
      {#if cell.note}<dd class="text-xs text-muted">{cell.note}</dd>{/if}
    </div>
  {/each}
</dl>
