<script lang="ts">
  import Checkbox from "@gaffa/ui/Checkbox.svelte";
  import type { ControlVariants } from "@gaffa/ui/control.js";
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import Textarea from "@gaffa/ui/Textarea.svelte";
  import { Check, Drum, Headphones, Mail, Phone, X } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ListEditor from "#lib/components/ListEditor.svelte";
  import Section from "#lib/components/Section.svelte";
  import { backlineProviders } from "#lib/enums.js";
  import type { BacklineProvider } from "#lib/enums.js";
  import { maxLength } from "#lib/forms.js";

  import type { SoundEngineer } from "../soundEngineer.types";
  import { houseEngineer, techInputSchema } from "../tech.schema";
  import type { BacklineItem, GigTech } from "../tech.types";

  let {
    tech,
    soundEngineers,
    errors,
    editing = $bindable(false),
  }: {
    tech: GigTech;
    soundEngineers: SoundEngineer[];
    errors: Record<string, string>;
    editing?: boolean;
  } = $props();

  type BacklineItemInput = Omit<BacklineItem, "id">;

  const content = useIntlayer("TechSection");

  const blank = (): BacklineItemInput => ({ name: "", provider: "unclear", note: "" });
  const tone: Record<BacklineProvider, string> = {
    unclear: "bg-warning-soft text-warning",
    venue: "bg-success-soft text-success",
    band: "bg-accent-soft text-accent",
    support: "bg-surface-2 text-text",
  };
  const controlTone: Record<BacklineProvider, ControlVariants["tone"]> = {
    unclear: "warning",
    venue: "success",
    band: "accent",
    support: "neutral",
  };
  const engineerOptions = $derived({
    "": $content.unassigned.value,
    [houseEngineer]: $content.houseEngineer.value,
    ...(tech.soundEngineer && { [tech.soundEngineer.id]: tech.soundEngineer.name }),
    ...Object.fromEntries(soundEngineers.map((engineer) => [engineer.id, engineer.name])),
  });
  const engineerChoice = $derived(
    tech.soundEngineer?.id ?? (tech.houseEngineer ? houseEngineer : ""),
  );
  const checks = $derived([{ label: $content.techRider.value, done: tech.riderSent }]);
</script>

<Section id="tech" title={$content.title} icon={Drum} action="?/tech" bind:editing>
  {#snippet summary()}
    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span class="flex items-center gap-1.5">
          <Headphones class="size-3.5 text-muted" />
          {#if tech.soundEngineer}
            <span class="font-medium">{tech.soundEngineer.name}</span>
          {:else if tech.houseEngineer}
            {$content.houseEngineer}
          {:else}
            <span class="text-warning">{$content.soundEngineerOpen}</span>
          {/if}
        </span>
        {#if tech.soundEngineer?.phone}
          <Link
            href="tel:{tech.soundEngineer.phone}"
            variant="quiet"
            muted
            class="flex items-center gap-1"
            ><Phone class="size-3.5" />{tech.soundEngineer.phone}</Link
          >
        {/if}
        {#if tech.soundEngineer?.email}
          <Link
            href="mailto:{tech.soundEngineer.email}"
            variant="quiet"
            muted
            class="flex items-center gap-1"
            ><Mail class="size-3.5" />{tech.soundEngineer.email}</Link
          >
        {/if}
      </div>
      {#if tech.backline.length > 0}
        <div class="flex flex-wrap gap-2">
          {#each tech.backline as item (item.id)}
            <span
              class={["rounded-lg px-2.5 py-1 text-sm", tone[item.provider]]}
              title={item.note || undefined}
            >
              <span class="font-medium">{item.name}</span>
              · {$content.backlineProvider[item.provider]}{item.note ? ` (${item.note})` : ""}
            </span>
          {/each}
        </div>
      {/if}
      <div class="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {#each checks as check (check.label)}
          <span class={["flex items-center gap-1", check.done ? "text-success" : "text-muted"]}>
            {#if check.done}<Check class="size-3.5" />{:else}<X class="size-3.5" />{/if}
            {check.label}
            {check.done ? $content.sent : $content.open}
          </span>
        {/each}
      </div>
      {#if tech.techNotes}<p class="text-sm whitespace-pre-line">{tech.techNotes}</p>{/if}
    </div>
  {/snippet}
  {#snippet form()}
    <ListEditor name="backline" initial={tech.backline} {blank} addLabel={$content.addItem.value}>
      {#snippet row(item: BacklineItemInput)}
        <div class="grid gap-2 sm:grid-cols-[11rem_11rem_1fr]">
          <Input
            class="font-medium"
            bind:value={item.name}
            placeholder={$content.itemPlaceholder}
            aria-label={$content.item}
            required
          />
          <Select
            class="font-medium"
            tone={controlTone[item.provider]}
            bind:value={item.provider}
            aria-label={$content.provider}
          >
            {#each backlineProviders as key (key)}
              <option value={key}>{$content.backlineProvider[key]}</option>
            {/each}
          </Select>
          <Input
            bind:value={item.note}
            placeholder={$content.notePlaceholder}
            aria-label={$content.note}
          />
        </div>
      {/snippet}
    </ListEditor>
    {#if errors.backline}<Message tone="danger">{errors.backline}</Message>{/if}
    <div class="border-t border-border pt-5">
      <Field
        label={$content.soundEngineer}
        hint={soundEngineers.length === 0 ? $content.noSoundEngineers : undefined}
      >
        <Select name="soundEngineer" options={engineerOptions} value={engineerChoice} />
      </Field>
    </div>
    <Checkbox name="riderSent" label={$content.riderSent} checked={tech.riderSent} />
    <Field label={$content.techNotes}>
      <Textarea
        name="techNotes"
        rows={3}
        placeholder={$content.techNotesPlaceholder}
        value={tech.techNotes}
        maxlength={maxLength(techInputSchema.shape.techNotes)}
      />
    </Field>
  {/snippet}
</Section>
