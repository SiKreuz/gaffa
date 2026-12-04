<script lang="ts">
  import type { ControlLabels } from "@gaffa/ui/controlLocale.js";
  import ControlLocale from "@gaffa/ui/ControlLocale.svelte";
  import type { Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { intlLocale } from "#lib/i18n/locale.js";
  import type { Locale } from "#lib/i18n/locale.js";

  let { locale, children }: { locale: Locale; children: Snippet } = $props();

  const content = useIntlayer("ControlLocaleProvider");

  const labels: ControlLabels = $derived({
    datePlaceholder: $content.datePlaceholder.value,
    timePlaceholder: $content.timePlaceholder.value,
    openCalendar: $content.openCalendar.value,
    previousMonth: $content.previousMonth.value,
    nextMonth: $content.nextMonth.value,
    invalidDate: $content.invalidDate.value,
    invalidTime: $content.invalidTime.value,
    notBefore: (date) => $content.notBefore({ date }).value,
    notAfter: (date) => $content.notAfter({ date }).value,
  });
</script>

<ControlLocale tag={intlLocale(locale)} {labels}>
  {@render children()}
</ControlLocale>
