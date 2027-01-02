<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import IconTile from "@gaffa/ui/IconTile.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import { CalendarPlus, Copy } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import SaveFailed from "#lib/components/SaveFailed.svelte";
  import { enhance } from "#lib/enhance.js";
  import type { SaveFailure } from "#lib/enhance.js";
  import { webcalUrl } from "#lib/gig/calendar.js";
  import { allowed } from "#lib/user/access.svelte.js";

  let { feedUrl }: { feedUrl: string | null } = $props();

  const content = useIntlayer("CalendarSubscription");

  let copyStatus = $state<"copied" | "copyFailed">();
  let failure = $state<SaveFailure | null>(null);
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

<p class="text-sm text-muted">{allowed("band") ? $content.intro : $content.introCrew}</p>
{#if feedUrl === null}
  <Card as="section" class="flex flex-col items-center gap-3 px-6 py-12 text-center">
    <IconTile size="lg">
      <CalendarPlus />
    </IconTile>
    <h2 class="font-semibold">{$content.noLinkTitle}</h2>
    <p class="max-w-sm text-sm text-muted">{$content.noLinkText}</p>
    <form
      method="POST"
      action="?/token"
      {@attach enhance(undefined, { onfailure: (next) => (failure = next) })}
    >
      <Button type="submit" variant="primary">{$content.createLink}</Button>
    </form>
    <SaveFailed {failure} />
  </Card>
{:else}
  <Card as="section" padding="md" class="flex flex-col gap-4">
    <div class="flex flex-col gap-1">
      <label for="feed-url" class="font-semibold">{$content.yourLink}</label>
      <p class="text-sm text-muted">
        {allowed("band") ? $content.keepSecret : $content.keepSecretCrew}
      </p>
    </div>
    <div class="flex gap-2">
      <Input
        bind:ref={input}
        id="feed-url"
        class="min-w-0 font-mono text-xs"
        readonly
        value={feedUrl}
        onfocus={() => input?.select()}
      />
      <Button variant="primary" onclick={() => copy(feedUrl)}>
        <Copy />
        {$content.copy}
      </Button>
    </div>
    <p role="status" class="text-sm text-muted empty:hidden">
      {#if copyStatus}{$content[copyStatus]}{/if}
    </p>
    <Button href={webcalUrl(feedUrl)} class="self-start" external>
      {$content.openInApp}
    </Button>
  </Card>

  <div class="flex flex-col gap-4">
    <Card as="section" padding="md" class="flex flex-col gap-2">
      <h2 class="font-semibold">{$content.apple}</h2>
      <ol class="list-decimal pl-5 text-sm text-muted">
        <li>{$content.appleSteps.open}</li>
        <li>{$content.appleSteps.confirm}</li>
        <li>{$content.appleSteps.refresh}</li>
      </ol>
    </Card>
    <Card as="section" padding="md" class="flex flex-col gap-2">
      <h2 class="font-semibold">{$content.google}</h2>
      <ol class="list-decimal pl-5 text-sm text-muted">
        <li>{$content.googleSteps.copy}</li>
        <li>{$content.googleSteps.add}</li>
        <li>{$content.googleSteps.paste}</li>
      </ol>
    </Card>
  </div>

  <section class="flex flex-col items-start gap-3 border-t border-border pt-5">
    <div class="flex flex-col gap-1">
      <h2 class="font-semibold">{$content.resetTitle}</h2>
      <p class="text-sm text-muted">{$content.resetText}</p>
    </div>
    <form
      method="POST"
      action="?/token"
      {@attach enhance(undefined, { onfailure: (next) => (failure = next) })}
    >
      <ConfirmButton label={$content.resetLink} message={$content.resetConfirm} />
    </form>
    <SaveFailed {failure} />
  </section>
{/if}
