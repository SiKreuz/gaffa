<script lang="ts">
  import Card from "@gigorga/ui/Card.svelte";
  import Field from "@gigorga/ui/Field.svelte";
  import Input from "@gigorga/ui/Input.svelte";
  import Select from "@gigorga/ui/Select.svelte";
  import Textarea from "@gigorga/ui/Textarea.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";

  import type { GigBasics } from "../gig.types";

  let {
    basics,
    venues,
    tours,
    errors,
    onclose,
    answerReminderDays = null,
  }: {
    basics: GigBasics;
    venues: { id: string; name: string; city: string }[];
    tours: { id: string; name: string }[];
    errors: Record<string, string>;
    onclose: () => void;
    answerReminderDays?: number | null;
  } = $props();

  const content = useIntlayer("BasicsForm");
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
      <Field label={$content.type}>
        <Select name="type" options={$content.gigType} value={basics.type} />
      </Field>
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
