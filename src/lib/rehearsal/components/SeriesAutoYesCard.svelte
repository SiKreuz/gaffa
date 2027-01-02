<script lang="ts">
  import Card from "@gaffa/ui/Card.svelte";
  import CardHeader from "@gaffa/ui/CardHeader.svelte";
  import IconTile from "@gaffa/ui/IconTile.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import Switch from "@gaffa/ui/Switch.svelte";
  import { Repeat } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { enhance } from "#lib/enhance.js";

  import type { RehearsalSeriesSummary } from "../rehearsal.types";

  let { series, errors }: { series: RehearsalSeriesSummary[]; errors: Record<string, string> } =
    $props();

  const content = useIntlayer("SeriesAutoYesCard");

  const nameOf = (entry: RehearsalSeriesSummary) =>
    `${$content.every[entry.weekday].value} ${entry.start}–${entry.end}`;

  function submitOnChange(event: Event & { currentTarget: HTMLInputElement }) {
    event.currentTarget.form?.requestSubmit();
  }
</script>

<Card as="section">
  <CardHeader title={$content.title.value} description={$content.description.value} />
  <ul class="divide-y divide-border">
    {#each series as entry (entry.id)}
      <li class="flex items-center gap-3 px-5 py-3 sm:px-6">
        <IconTile><Repeat /></IconTile>
        <div class="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <div class="flex min-w-0 flex-col">
            <span class="font-semibold tabular-nums">{nameOf(entry)}</span>
            {#if entry.place}
              <span class="text-sm text-muted">{entry.place}</span>
            {/if}
          </div>
          <form
            method="POST"
            action="?/autoYes"
            {@attach enhance(
              ({ formElement }) =>
                async ({ result, update }) => {
                  await update({ reset: false });
                  const toggle = formElement.elements.namedItem("on");
                  if (result.type !== "success" && toggle instanceof HTMLInputElement) {
                    toggle.checked = entry.autoYes;
                  }
                },
              { repeat: true },
            )}
          >
            <input type="hidden" name="id" value={entry.id} />
            <Switch
              name="on"
              label={$content.alwaysYes.value}
              aria-label={$content.switchFor({ series: nameOf(entry) }).value}
              checked={entry.autoYes}
              onchange={submitOnChange}
            />
          </form>
        </div>
      </li>
    {/each}
  </ul>
  {#if errors._}
    <div class="px-5 pb-4 sm:px-6">
      <Message tone="danger">{errors._}</Message>
    </div>
  {/if}
</Card>
