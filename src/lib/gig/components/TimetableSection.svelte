<script lang="ts">
  import { Clock, Lock, LockOpen } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ListEditor from "#lib/components/ListEditor.svelte";
  import Section from "#lib/components/Section.svelte";

  import { timesOf } from "../daysheet";
  import type { TimetableEntryInput } from "../gig.schema";
  import type { TimetableEntry } from "../gig.types";

  let {
    timetable,
    errors,
    editing = $bindable(false),
  }: { timetable: TimetableEntry[]; errors: Record<string, string>; editing?: boolean } = $props();

  const blank = (): TimetableEntryInput => ({
    kind: "other",
    start: "",
    end: "",
    label: "",
    fixed: false,
  });
  const filled = $derived(timesOf(timetable));

  const content = useIntlayer("TimetableSection");
</script>

<Section id="timetable" title={$content.title.value} icon={Clock} action="?/timetable" bind:editing>
  {#snippet summary()}
    {#if filled.length > 0}
      <ol class="flex flex-col gap-1.5">
        {#each filled as entry (entry.id)}
          <li
            class={[
              "flex items-baseline gap-3 text-sm",
              entry.fixed && "font-semibold text-accent",
            ]}
          >
            <span class="w-24 shrink-0 tabular-nums">
              {entry.start}{entry.end ? `–${entry.end}` : ""}
            </span>
            <span class="flex items-center gap-1.5">
              {$content.timetableKind[entry.kind]}
              {#if entry.fixed}<Lock class="size-3" />{/if}
            </span>
            {#if entry.label}<span class="font-normal text-muted">{entry.label}</span>{/if}
          </li>
        {/each}
      </ol>
    {:else}
      <p class="text-sm text-muted">{$content.empty}</p>
    {/if}
  {/snippet}
  {#snippet form()}
    <p class="text-xs text-muted">
      {$content.fixedHint}
    </p>
    <ListEditor name="entries" initial={timetable} {blank} addLabel={$content.addRow}>
      {#snippet row(item: TimetableEntryInput)}
        <div class="grid grid-cols-2 gap-2 sm:grid-cols-[10rem_7rem_7rem_1fr_auto]">
          <select
            class="col-span-2 input sm:col-span-1"
            bind:value={item.kind}
            aria-label={$content.kind}
          >
            {#each Object.entries($content.timetableKind) as [key, text] (key)}
              <option value={key}>{text}</option>
            {/each}
          </select>
          <input
            type="time"
            class={["input", item.fixed && "border-accent font-semibold text-accent"]}
            bind:value={item.start}
            aria-label={$content.start}
          />
          <input type="time" class="input" bind:value={item.end} aria-label={$content.end} />
          <input
            class="col-span-2 input sm:col-span-1"
            bind:value={item.label}
            placeholder={$content.note}
            aria-label={$content.note}
          />
          <button
            type="button"
            class={[
              "col-span-2 btn h-10 px-3 sm:col-span-1",
              item.fixed ? "bg-accent-soft text-accent" : "btn-ghost text-muted",
            ]}
            onclick={() => (item.fixed = !item.fixed)}
            aria-pressed={item.fixed}
            title={$content.fixed}
          >
            {#if item.fixed}<Lock class="size-4" />{:else}<LockOpen class="size-4" />{/if}
            <span class="sm:hidden">{item.fixed ? $content.fixed : $content.flexible}</span>
          </button>
        </div>
      {/snippet}
    </ListEditor>
    {#if errors.entries}<span class="text-sm text-danger">{errors.entries}</span>{/if}
  {/snippet}
</Section>
