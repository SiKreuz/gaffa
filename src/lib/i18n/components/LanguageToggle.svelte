<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import SegmentedControl from "@gaffa/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gaffa/ui/SegmentedItem.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { enhance } from "#lib/enhance.js";
  import { useLocale } from "#lib/i18n/context.js";
  import { localeNames, locales } from "#lib/i18n/locale.js";

  let { compact = false, tone = "surface" }: { compact?: boolean; tone?: "surface" | "side" } =
    $props();

  const content = useIntlayer("LanguageToggle");
  const locale = useLocale();
</script>

<form method="POST" action={resolve("/locale")} {@attach enhance(undefined, { repeat: true })}>
  <input type="hidden" name="redirectTo" value={page.url.pathname + page.url.search} />
  <SegmentedControl label={$content.label} {tone}>
    {#each locales as code (code)}
      <SegmentedItem
        type="submit"
        name="locale"
        value={code}
        lang={code}
        title={compact ? localeNames[code] : undefined}
        active={locale.current === code}
      >
        {#if compact}
          <span aria-hidden="true">{code.toUpperCase()}</span>
          <span class="sr-only">{localeNames[code]}</span>
        {:else}
          {localeNames[code]}
        {/if}
      </SegmentedItem>
    {/each}
  </SegmentedControl>
</form>
