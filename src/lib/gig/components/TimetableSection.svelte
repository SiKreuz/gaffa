<script lang="ts">
  import Button from "@gigorga/ui/Button.svelte";
  import Input from "@gigorga/ui/Input.svelte";
  import Message from "@gigorga/ui/Message.svelte";
  import Select from "@gigorga/ui/Select.svelte";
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
          <Select
            class="col-span-2 sm:col-span-1"
            bind:value={item.kind}
            aria-label={$content.kind}
          >
            {#each Object.entries($content.timetableKind) as [key, text] (key)}
              <option value={key}>{text}</option>
            {/each}
          </Select>
          <Input
            type="time"
            tone={item.fixed ? "accent" : "default"}
            class={item.fixed ? "font-semibold" : undefined}
            bind:value={item.start}
            aria-label={$content.start}
          />
          <Input type="time" bind:value={item.end} aria-label={$content.end} />
          <Input
            class="col-span-2 sm:col-span-1"
            bind:value={item.label}
            placeholder={$content.note}
            aria-label={$content.note}
          />
          <Button
            variant="toggle"
            class="col-span-2 sm:col-span-1"
            onclick={() => (item.fixed = !item.fixed)}
            aria-pressed={item.fixed}
            title={$content.fixed}
          >
            {#if item.fixed}<Lock />{:else}<LockOpen />{/if}
            <span class="sm:hidden">{item.fixed ? $content.fixed : $content.flexible}</span>
          </Button>
        </div>
      {/snippet}
    </ListEditor>
    {#if errors.entries}<Message tone="danger">{errors.entries}</Message>{/if}
  {/snippet}
</Section>
