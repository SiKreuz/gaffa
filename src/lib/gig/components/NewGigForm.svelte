<script lang="ts">
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import Button from "@gigorga/ui/Button.svelte";
  import Field from "@gigorga/ui/Field.svelte";
  import Input from "@gigorga/ui/Input.svelte";
  import Label from "@gigorga/ui/Label.svelte";
  import RadioCard from "@gigorga/ui/RadioCard.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { RequestPlan } from "#lib/discord/discord.types.js";
  import { todayIso } from "#lib/format.js";
  import type { FieldErrors } from "#lib/forms.js";
  import { findByName } from "#lib/venue/venue.js";
  import type { VenueSummary } from "#lib/venue/venue.types.js";

  import { defaultAnswerBy } from "../gig";

  let {
    venues,
    answerDays,
    request,
    form = null,
  }: {
    venues: VenueSummary[];
    answerDays: number | null;
    request: RequestPlan;
    form?: Partial<FieldErrors> | null;
  } = $props();

  const content = useIntlayer("NewGigForm");

  let date = $derived(form?.values?.date ?? "");
  let venueName = $derived(form?.values?.venueName ?? "");
  let status = $derived(form?.values?.status === "confirmed" ? "confirmed" : "pending");
  let answerBy = $derived(
    form?.values?.answerBy ?? defaultAnswerBy(todayIso(), date, answerDays) ?? "",
  );
  const known = $derived(findByName(venues, venueName) !== undefined);
</script>

<form method="POST" use:enhance class="flex flex-col gap-5">
  <Field label={$content.when} error={form?.errors?.date}>
    <Input name="date" type="date" bind:value={date} required />
  </Field>
  <Field
    label={$content.where}
    error={form?.errors?.venueName}
    hint={venueName.trim() && !known ? $content.newVenue : undefined}
  >
    <Input
      name="venueName"
      list="venues"
      placeholder={$content.venue}
      autocomplete="off"
      bind:value={venueName}
    />
    <datalist id="venues">
      {#each venues as venue (venue.id)}<option value={venue.name}>{venue.city}</option>{/each}
    </datalist>
  </Field>
  <Field label={$content.name} hint={$content.nameHint}>
    <Input name="title" value={form?.values?.title ?? ""} placeholder={$content.namePlaceholder} />
  </Field>
  <fieldset class="flex flex-col gap-2">
    <Label as="legend" class="mb-2">{$content.stage}</Label>
    <div class="grid gap-2 sm:grid-cols-2">
      <RadioCard
        name="status"
        value="pending"
        bind:group={status}
        label={$content.request}
        description={$content.requestDescription}
      />
      <RadioCard
        name="status"
        value="confirmed"
        bind:group={status}
        label={$content.confirmed}
        description={$content.confirmedDescription}
      />
    </div>
  </fieldset>
  {#if status === "pending"}
    <Field
      label={$content.answerBy}
      error={form?.errors?.answerBy}
      hint={answerDays === null
        ? $content.optional
        : $content.answerDaysHint({ count: answerDays })}
    >
      <Input name="answerBy" type="date" bind:value={answerBy} max={date || undefined} />
    </Field>
    {#if request}
      <p class="text-sm text-muted">
        {request.reminderDays === null || answerBy === ""
          ? $content.discordAsks
          : $content.discordReminds({ count: request.reminderDays })}
      </p>
    {/if}
  {:else}
    <p class="text-sm text-muted">{$content.confirmedHint}</p>
  {/if}
  <div class="flex justify-end gap-2 border-t border-border pt-4">
    <Button href={resolve("/")}>{$content.cancel}</Button>
    <Button type="submit" variant="primary">
      {status === "pending" ? $content.createRequest : $content.create}
    </Button>
  </div>
</form>
