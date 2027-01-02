<script lang="ts">
  import Checkbox from "@gaffa/ui/Checkbox.svelte";
  import type { ControlVariants } from "@gaffa/ui/control.js";
  import Fact from "@gaffa/ui/Fact.svelte";
  import FactList from "@gaffa/ui/FactList.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import Textarea from "@gaffa/ui/Textarea.svelte";
  import { Check, Drum, Headphones, X } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ListEditor from "#lib/components/ListEditor.svelte";
  import Section from "#lib/components/Section.svelte";
  import { backlineProviders } from "#lib/enums.js";
  import type { BacklineProvider } from "#lib/enums.js";
  import { maxLength } from "#lib/forms.js";
  import type { CrewReply } from "#lib/gig/crewOffer.types.js";
  import { useFormat } from "#lib/i18n/context.js";
  import MemberAvatar from "#lib/user/components/MemberAvatar.svelte";
  import type { Member } from "#lib/user/user.types.js";

  import { saidNo, soundEngineerOpen, withSoundEngineers } from "../tech";
  import { techInputSchema } from "../tech.schema";
  import type { BacklineItem, GigTech } from "../tech.types";
  import EngineerPicker from "./EngineerPicker.svelte";

  let {
    tech,
    crew,
    replies = [],
    errors,
    editing = $bindable(false),
  }: {
    tech: GigTech;
    crew: Member[];
    replies?: CrewReply[];
    errors: Record<string, string>;
    editing?: boolean;
  } = $props();

  type BacklineItemInput = Omit<BacklineItem, "id">;

  const content = useIntlayer("TechSection");
  const format = useFormat();

  const blank = (): BacklineItemInput => ({ name: "", provider: "unclear", note: "" });
  const tone: Record<BacklineProvider, string> = {
    unclear: "bg-warning-soft text-warning",
    venue: "bg-success-soft text-success",
    band: "bg-accent-soft text-accent",
    support: "bg-surface-2 text-text",
    headliner: "bg-accent-soft text-accent",
  };
  const controlTone: Record<BacklineProvider, ControlVariants["tone"]> = {
    unclear: "warning",
    venue: "success",
    band: "accent",
    support: "neutral",
    headliner: "accent",
  };
  const engineers = $derived(withSoundEngineers(crew, tech.soundEngineers));
  const replyGroups = $derived(
    (
      [
        ["yes", "yes"],
        ["none", null],
        ["no", "no"],
      ] as const
    )
      .map(([key, answer]) => ({
        key,
        names: replies.filter((reply) => reply.answer === answer).map((reply) => reply.name),
      }))
      .filter(({ names }) => names.length > 0),
  );
  const askOthers = $derived(
    tech.soundEngineers.length > 0 && tech.soundEngineers.every(({ id }) => saidNo(replies, id))
      ? $content.askOthers({ names: format.list(tech.soundEngineers.map(({ name }) => name)) })
          .value
      : undefined,
  );
  const checks = $derived([{ label: $content.techRider.value, done: tech.riderSent }]);
</script>

<Section id="tech" title={$content.title} icon={Drum} action="?/tech" bind:editing>
  {#snippet summary()}
    <div class="flex flex-col gap-4">
      {#each tech.soundEngineers as engineer (engineer.id)}
        <div class="flex items-center gap-2.5">
          <MemberAvatar member={engineer} />
          <div class="flex flex-col">
            <span class="text-sm font-semibold">{engineer.name}</span>
            <span class="text-xs text-muted">{$content.soundEngineer}</span>
            {#if saidNo(replies, engineer.id)}
              <span class="text-xs font-medium text-danger">{$content.reply.no}</span>
            {/if}
          </div>
        </div>
      {:else}
        <span class="flex items-center gap-1.5 text-sm">
          <Headphones class="size-3.5 text-muted" />
          {#if tech.houseEngineer}
            {$content.houseEngineer}
          {:else}
            <span class="text-warning">{$content.soundEngineerOpen}</span>
          {/if}
        </span>
      {/each}
      {#if askOthers}<p class="text-sm text-muted">{askOthers}</p>{/if}
      {#if soundEngineerOpen(tech) && replyGroups.length > 0}
        <FactList>
          {#each replyGroups as { key, names } (key)}
            <Fact label={$content.reply[key]}>{format.list(names)}</Fact>
          {/each}
        </FactList>
      {/if}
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
        hint={engineers.length === 0 ? $content.noCrew : askOthers}
        error={errors.soundEngineers}
      >
        <EngineerPicker
          crew={engineers}
          picked={tech.soundEngineers.map((engineer) => engineer.id)}
          houseEngineer={tech.houseEngineer}
          {replies}
        />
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
