<script lang="ts">
  import { enhance } from "$app/forms";
  import { CalendarPlus, Copy } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import OutboundLink from "#lib/components/OutboundLink.svelte";
  import { webcalUrl } from "#lib/gig/calendar.js";

  let { feedUrl }: { feedUrl: string | null } = $props();

  const content = useIntlayer("CalendarSubscription");

  let copyStatus = $state<"copied" | "copyFailed">();
  let input = $state<HTMLInputElement>();

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      copyStatus = "copied";
    } catch {
      input?.select();
      copyStatus = "copyFailed";
    }
  }
</script>

{#if feedUrl === null}
  <section class="flex flex-col items-center gap-3 card px-6 py-12 text-center">
    <span
      class="flex size-12 items-center justify-center rounded-full bg-accent-soft text-accent"
      aria-hidden="true"
    >
      <CalendarPlus class="size-5" />
    </span>
    <h2 class="font-semibold">{$content.noLinkTitle}</h2>
    <p class="max-w-sm text-sm text-muted">{$content.noLinkText}</p>
    <form method="POST" action="?/token" use:enhance>
      <button type="submit" class="btn btn-primary">{$content.createLink}</button>
    </form>
  </section>
{:else}
  <section class="flex flex-col gap-4 card p-4 sm:p-5">
    <div class="flex flex-col gap-1">
      <label for="feed-url" class="font-semibold">{$content.yourLink}</label>
      <p class="text-sm text-muted">{$content.keepSecret}</p>
    </div>
    <div class="flex gap-2">
      <input
        bind:this={input}
        id="feed-url"
        class="input min-w-0 font-mono text-xs"
        readonly
        value={feedUrl}
        onfocus={(event) => event.currentTarget.select()}
      />
      <button type="button" class="btn btn-primary" onclick={() => copy(feedUrl)}>
        <Copy class="size-4" aria-hidden="true" />
        {$content.copy}
      </button>
    </div>
    <p role="status" class="text-sm text-muted empty:hidden">
      {#if copyStatus}{$content[copyStatus]}{/if}
    </p>
    <OutboundLink href={webcalUrl(feedUrl)} class="btn self-start btn-ghost">
      {$content.openInApp}
    </OutboundLink>
  </section>

  <div class="grid gap-4 sm:grid-cols-2">
    <section class="flex flex-col gap-2 card p-4 sm:p-5">
      <h2 class="font-semibold">{$content.apple}</h2>
      <ol class="list-decimal pl-5 text-sm text-muted">
        <li>{$content.appleSteps.open}</li>
        <li>{$content.appleSteps.confirm}</li>
        <li>{$content.appleSteps.refresh}</li>
      </ol>
    </section>
    <section class="flex flex-col gap-2 card p-4 sm:p-5">
      <h2 class="font-semibold">{$content.google}</h2>
      <ol class="list-decimal pl-5 text-sm text-muted">
        <li>{$content.googleSteps.copy}</li>
        <li>{$content.googleSteps.add}</li>
        <li>{$content.googleSteps.paste}</li>
      </ol>
    </section>
  </div>

  <section
    class="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between"
  >
    <div class="flex flex-col gap-1">
      <h2 class="font-semibold">{$content.resetTitle}</h2>
      <p class="text-sm text-muted">{$content.resetText}</p>
    </div>
    <form method="POST" action="?/token" use:enhance>
      <ConfirmButton label={$content.resetLink} message={$content.resetConfirm} />
    </form>
  </section>
{/if}
