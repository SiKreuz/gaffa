<script lang="ts">
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { useIntlayer } from "svelte-intlayer";

  import { useLocale } from "#lib/i18n/context.js";
  import { locales } from "#lib/i18n/locale.js";

  let { compact = false, tone = "surface" }: { compact?: boolean; tone?: "surface" | "side" } =
    $props();

  const names = { de: "Deutsch", en: "English" } as const;

  const content = useIntlayer("LanguageToggle");
  const locale = useLocale();
</script>

<form method="POST" action={resolve("/locale")} use:enhance>
  <input type="hidden" name="redirectTo" value={page.url.pathname + page.url.search} />
  <div
    role="group"
    aria-label={$content.label}
    class={[
      "grid grid-cols-2 gap-0.5 rounded-lg p-0.5",
      tone === "side" ? "bg-side-track" : "bg-surface-2",
    ]}
  >
    {#each locales as code (code)}
      <button
        type="submit"
        name="locale"
        value={code}
        lang={code}
        title={compact ? names[code] : undefined}
        aria-pressed={locale.current === code}
        class={[
          "inline-flex h-8 cursor-pointer items-center justify-center rounded-md px-2 text-xs font-medium transition-colors",
          tone === "side"
            ? locale.current === code
              ? "bg-side-active text-side-text"
              : "text-side-muted hover:text-side-text"
            : locale.current === code
              ? "bg-surface text-text shadow-sm"
              : "text-muted hover:text-text",
        ]}
      >
        {#if compact}
          <span aria-hidden="true">{code.toUpperCase()}</span>
          <span class="sr-only">{names[code]}</span>
        {:else}
          {names[code]}
        {/if}
      </button>
    {/each}
  </div>
</form>
