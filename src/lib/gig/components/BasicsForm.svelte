<script lang="ts">
  import Card from "@gaffa/ui/Card.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import Textarea from "@gaffa/ui/Textarea.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { ActRef } from "#lib/act/act.types.js";
  import ActPicker from "#lib/act/components/ActPicker.svelte";
  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import FestivalPicker from "#lib/festival/components/FestivalPicker.svelte";
  import type { FestivalSummary } from "#lib/festival/festival.types.js";
  import type { TourId, VenueId } from "#lib/ids.js";
  import TourPicker from "#lib/tour/components/TourPicker.svelte";
  import VenuePicker from "#lib/venue/components/VenuePicker.svelte";

  import type { GigBasics } from "../gig.types";

  let {
    basics,
    venues,
    acts,
    festivals = [],
    tours,
    errors,
    onclose,
    answerReminderDays = null,
  }: {
    basics: GigBasics;
    venues: { id: VenueId; name: string; city: string }[];
    acts: ActRef[];
    festivals?: FestivalSummary[];
    tours: { id: TourId; name: string }[];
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
    {#if errors._}
      <Message tone="danger">{errors._}</Message>
    {/if}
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
        <VenuePicker {venues} name="venueId" value={basics.venueId} clearable />
      </Field>
      <Field
        label={$content.type}
        hint={type !== "support" && basics.headlinerId !== null
          ? $content.headlinerDropped
          : type !== "festival" && basics.festivalId !== null
            ? $content.festivalDropped
            : undefined}
      >
        <Select name="type" options={$content.gigType} bind:value={type} />
      </Field>
      {#if type === "support"}
        <Field label={$content.headliner} hint={$content.headlinerHint}>
          <ActPicker {acts} name="headlinerId" value={basics.headlinerId} clearable />
        </Field>
      {/if}
      {#if type === "festival"}
        <Field label={$content.festival} hint={$content.festivalHint}>
          <FestivalPicker {festivals} name="festivalId" value={basics.festivalId} clearable />
        </Field>
      {/if}
      <Field label={$content.tour} hint={$content.tourHint}>
        <TourPicker {tours} name="tourId" value={basics.tourId} />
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
