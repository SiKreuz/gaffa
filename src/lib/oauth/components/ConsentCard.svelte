<script lang="ts">
  import { enhance } from "$app/forms";
  import type { SubmitFunction } from "$app/forms";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import IconTile from "@gaffa/ui/IconTile.svelte";
  import { PlugZap } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { Consent } from "../oauth.types";

  let {
    consent,
    userName,
    location,
    error = null,
  }: {
    consent: Consent;
    userName: string;
    location: string | null;
    error?: string | null;
  } = $props();

  const content = useIntlayer("ConsentCard");

  const app = $derived(consent.clientName || $content.unnamedApp.value);

  const leave: SubmitFunction =
    () =>
    async ({ result, update }) => {
      if (result.type === "success" && typeof result.data?.location === "string") {
        globalThis.location.assign(result.data.location);
        return;
      }
      await update();
    };
</script>

<Card as="section" padding="md" class="mx-auto flex max-w-md flex-col gap-5">
  <div class="flex items-center gap-3">
    <IconTile size="lg"><PlugZap /></IconTile>
    <h1 class="text-lg font-semibold">{$content.title({ app }).value}</h1>
  </div>
  <p class="text-sm">{$content.actsAs({ name: userName }).value}</p>
  <p class="text-sm text-muted">
    {$content.returnsTo} <span class="font-mono">{consent.redirectHost}</span>
  </p>
  {#if error}
    <p role="alert" class="text-sm text-danger">{error}</p>
  {/if}
  {#if location === null}
    <form method="POST" {@attach enhance(leave)} class="flex flex-wrap justify-end gap-2">
      {#each Object.entries(consent.fields) as [name, value] (name)}
        <input type="hidden" {name} {value} />
      {/each}
      <Button type="submit" formaction="?/deny">{$content.deny}</Button>
      <Button type="submit" variant="primary" formaction="?/allow">{$content.allow}</Button>
    </form>
    <p class="text-xs text-muted">{$content.disconnectHint}</p>
  {:else}
    <Button href={location} variant="primary" class="self-end">{$content.continue}</Button>
  {/if}
</Card>
