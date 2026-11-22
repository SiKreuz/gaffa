<script lang="ts">
  import Card from "@gaffa/ui/Card.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import Textarea from "@gaffa/ui/Textarea.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { ActRef } from "#lib/act/act.types.js";
  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";

  import type { GigBasics } from "../gig.types";

  let {
    basics,
    venues,
    acts,
    tours,
    errors,
    onclose,
    answerReminderDays = null,
  }: {
    basics: GigBasics;
    venues: { id: string; name: string; city: string }[];
    acts: ActRef[];
    tours: { id: string; name: string }[];
    errors: Record<string, string>;
    onclose: () => void;
    answerReminderDays?: number | null;
  } = $props();

  const content = useIntlayer("BasicsForm");
  let type = $derived(basics.type);
  const answerByHint = $derived(
    answerReminderDays === null
      ? $content.answerByHint.value
      : `${$content.answerByHint.value} ${$content.answerByReminder({ count: answerReminderDays }).value}`,
  );
</script>

<Card id="basics" padding="lg">
  <SectionForm action="?/basics" onsaved={onclose} oncancel={onclose}>
    <div class="grid gap-4 sm:grid-cols-2">
      <div class="sm:col-span-2">
        <Field label={$content.title} error={errors.title}>
          <Input name="title" value={basics.title} required />
        </Field>
      </div>
      <Field label={$content.date} error={errors.date}>
        <Input name="date" type="date" value={basics.date} required />
      </Field>
      {#if basics.status === "pending"}
        <Field label={$content.answerBy} hint={answerByHint} error={errors.answerBy}>
          <Input name="answerBy" type="date" value={basics.answerBy ?? ""} />
        </Field>
      {/if}
      <Field label={$content.venue}>
        <Select name="venueId" value={basics.venueId ?? ""}>
          <option value="">{$content.venueOpen}</option>
          {#each venues as venue (venue.id)}
            <option value={venue.id}>{venue.name}{venue.city ? ` (${venue.city})` : ""}</option>
          {/each}
        </Select>
      </Field>
      <Field
        label={$content.type}
        hint={type !== "support" && basics.headlinerId !== null
          ? $content.headlinerDropped
          : undefined}
      >
        <Select name="type" options={$content.gigType} bind:value={type} />
      </Field>
      {#if type === "support"}
        <Field label={$content.headliner} hint={$content.headlinerHint}>
          <Select name="headlinerId" value={basics.headlinerId ?? ""}>
            <option value="">{$content.headlinerOpen}</option>
            {#each acts as act (act.id)}
              <option value={act.id}>{act.name}</option>
            {/each}
          </Select>
        </Field>
      {/if}
      <Field label={$content.tour} hint={$content.tourHint}>
        <Select name="tourId" value={basics.tourId ?? ""}>
          <option value="">{$content.noTour}</option>
          {#each tours as tour (tour.id)}
            <option value={tour.id}>{tour.name}</option>
          {/each}
        </Select>
      </Field>
      <div class="sm:col-span-2">
        <Field label={$content.notes}>
          <Textarea name="notes" rows={3} value={basics.notes} />
        </Field>
      </div>
    </div>
    {#snippet extra()}
      <div class="mr-auto">
        <ConfirmButton
          message={$content.deleteQuestion}
          label={$content.deleteGig}
          formaction="?/delete"
        />
      </div>
    {/snippet}
  </SectionForm>
</Card>
