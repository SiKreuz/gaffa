<script lang="ts">
  import { useLocale } from "#lib/i18n/context.js";
  import { intlLocale } from "#lib/i18n/locale.js";

  let { date }: { date: string } = $props();

  const locale = useLocale();

  const parts = $derived.by(() => {
    const formatted = new Intl.DateTimeFormat(intlLocale(locale.current), {
      weekday: "short",
      day: "2-digit",
      month: "short",
      timeZone: "UTC",
    }).formatToParts(new Date(`${date}T00:00:00Z`));
    const part = (type: Intl.DateTimeFormatPartTypes) =>
      formatted.find((entry) => entry.type === type)?.value.replaceAll(".", "") ?? "";
    return [part("weekday"), part("day"), part("month")];
  });
</script>

<div
  class="hidden w-20 shrink-0 flex-col items-center rounded-2xl bg-accent-soft py-2 text-accent sm:flex"
  aria-hidden="true"
>
  <span class="text-xs font-semibold uppercase">{parts[0]}</span>
  <span class="text-3xl leading-none font-bold">{parts[1]}</span>
  <span class="text-xs font-semibold uppercase">{parts[2]}</span>
</div>
