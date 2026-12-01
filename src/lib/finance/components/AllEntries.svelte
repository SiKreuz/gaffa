<script lang="ts">
  import Field from "@gaffa/ui/Field.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { UserId } from "#lib/ids.js";

  import type { EntryAccess } from "../entryAccess";
  import { filterEntries, noFilter, peopleIn } from "../entryFilter";
  import type { EntryFilter } from "../entryFilter";
  import { entryScopeKinds } from "../entryScope";
  import type { ScopedEntry } from "../finance.types";
  import EntryList from "./EntryList.svelte";

  let {
    entries,
    access,
    userId,
    onedit,
  }: {
    entries: ScopedEntry[];
    access: EntryAccess;
    userId: UserId | undefined;
    onedit: (entry: ScopedEntry) => void;
  } = $props();

  const content = useIntlayer("AllEntries");

  let filter = $state<EntryFilter>({ ...noFilter });

  const shown = $derived(filterEntries(entries, filter));
  const scopeOptions = $derived({
    all: $content.all.value,
    ...Object.fromEntries(entryScopeKinds.map((kind) => [kind, $content.scopes[kind].value])),
  });
  const stateOptions = $derived({
    all: $content.all.value,
    open: $content.states.open.value,
    settled: $content.states.settled.value,
  });
  const personOptions = $derived({
    all: $content.all.value,
    ...Object.fromEntries(peopleIn(entries).map((person) => [person.id, person.name])),
  });
</script>

<section aria-labelledby="everyone" class="flex flex-col gap-3">
  <h2 id="everyone" class="text-xs font-semibold tracking-wider text-muted uppercase">
    {$content.title}
  </h2>
  {#if entries.length === 0}
    <p class="text-sm text-muted">{$content.noEntries}</p>
  {:else}
    <div role="group" aria-label={$content.filters} class="grid grid-cols-3 gap-2 sm:gap-3">
      <Field label={$content.scope}>
        <Select size="sm" options={scopeOptions} bind:value={filter.scope} />
      </Field>
      <Field label={$content.state}>
        <Select size="sm" options={stateOptions} bind:value={filter.state} />
      </Field>
      <Field label={$content.person}>
        <Select size="sm" options={personOptions} bind:value={filter.person} />
      </Field>
    </div>
    {#if shown.length === 0}
      <p class="text-sm text-muted">{$content.noMatch}</p>
    {/if}
    <EntryList
      entries={shown}
      label={$content.title.value}
      {access}
      {userId}
      withScope
      mine={false}
      {onedit}
    />
  {/if}
</section>
