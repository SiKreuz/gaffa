<script lang="ts">
  import type { Snippet } from "svelte";
  import { untrack } from "svelte";
  import { setupIntlayer } from "svelte-intlayer";

  import type { Locale } from "#lib/i18n/locale.js";

  import ControlLocaleProvider from "./ControlLocaleProvider.svelte";

  let { locale, children }: { locale: Locale; children: Snippet } = $props();

  const intlayer = setupIntlayer(untrack(() => locale));

  $effect.pre(() => {
    intlayer.setLocale(locale);
    document.documentElement.lang = locale;
  });
</script>

<ControlLocaleProvider {locale}>
  {@render children()}
</ControlLocaleProvider>
