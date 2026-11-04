<script lang="ts">
  import Checkbox from "@gigorga/ui/Checkbox.svelte";
  import Fact from "@gigorga/ui/Fact.svelte";
  import FactList from "@gigorga/ui/FactList.svelte";
  import Field from "@gigorga/ui/Field.svelte";
  import Input from "@gigorga/ui/Input.svelte";
  import Link from "@gigorga/ui/Link.svelte";
  import Select from "@gigorga/ui/Select.svelte";
  import Textarea from "@gigorga/ui/Textarea.svelte";
  import { BedDouble, ExternalLink, MapPin } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Section from "#lib/components/Section.svelte";
  import { accommodationTypes } from "#lib/enums.js";
  import { useFormat } from "#lib/i18n/context.js";

  import type { GigAccommodation } from "../hospitality.types";

  let {
    accommodation,
    errors,
    editing = $bindable(false),
  }: {
    accommodation: GigAccommodation;
    errors: Record<string, string>;
    editing?: boolean;
  } = $props();

  const content = useIntlayer("AccommodationSection");
  const format = useFormat();

  const mapsUrl = $derived(
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(accommodation.accommodationAddress)}`,
  );
</script>

<Section
  id="accommodation"
  title={$content.title}
  icon={BedDouble}
  action="?/accommodation"
  bind:editing
>
  {#snippet summary()}
    <FactList>
      <Fact label={$content.type}
        >{accommodation.accommodationType === null
          ? $content.notSet
          : $content.accommodationType[accommodation.accommodationType]}</Fact
      >
      {#if accommodation.accommodationName}<Fact label={$content.name}
          >{accommodation.accommodationName}</Fact
        >{/if}
      {#if accommodation.beds !== null}<Fact label={$content.beds}>{accommodation.beds}</Fact>{/if}
      {#if accommodation.accommodationAddress}
        <Fact label={$content.address} wide>
          <Link href={mapsUrl} external variant="quiet" class="inline-flex items-center gap-1">
            <MapPin class="size-3.5" />{accommodation.accommodationAddress}
          </Link>
        </Fact>
      {/if}
      {#if accommodation.checkIn}<Fact label={$content.checkIn}>{accommodation.checkIn}</Fact>{/if}
      <Fact label={$content.extras}>
        {[
          accommodation.breakfast ? $content.withBreakfast.value : "",
          accommodation.accommodationPaid ? $content.promoterPays.value : "",
        ]
          .filter(Boolean)
          .join(" · ") || "–"}
      </Fact>
      {#if accommodation.accommodationLink}
        <Fact label={$content.link}>
          <Link
            href={accommodation.accommodationLink}
            external
            variant="accent"
            class="inline-flex items-center gap-1"
          >
            {$content.open}<ExternalLink class="size-3" />
          </Link>
        </Fact>
      {/if}
      {#if accommodation.accommodationNotes}<Fact label={$content.notes} wide
          >{accommodation.accommodationNotes}</Fact
        >{/if}
    </FactList>
  {/snippet}
  {#snippet form()}
    <div class="grid gap-4 sm:grid-cols-2">
      <Field label={$content.type}>
        <Select name="accommodationType" value={accommodation.accommodationType ?? ""}>
          <option value="">{$content.notSet}</option>
          {#each accommodationTypes as key (key)}
            <option value={key}>{$content.accommodationType[key]}</option>
          {/each}
        </Select>
      </Field>
      <Field label={$content.name}>
        <Input name="accommodationName" value={accommodation.accommodationName} />
      </Field>
      <Field label={$content.address}>
        <Input name="accommodationAddress" value={accommodation.accommodationAddress} />
      </Field>
      <Field label={$content.linkOrBooking} error={errors.accommodationLink}>
        <Input name="accommodationLink" value={accommodation.accommodationLink} />
      </Field>
      <Field label={$content.beds} error={errors.beds}>
        <Input name="beds" inputmode="numeric" value={format.number(accommodation.beds)} />
      </Field>
      <Field label={$content.checkIn} error={errors.checkIn}>
        <Input name="checkIn" type="time" value={accommodation.checkIn} />
      </Field>
      <div class="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:gap-8">
        <Checkbox
          name="breakfast"
          label={$content.breakfastIncluded}
          checked={accommodation.breakfast}
        />
        <Checkbox
          name="accommodationPaid"
          label={$content.paidByPromoter}
          checked={accommodation.accommodationPaid}
        />
      </div>
      <div class="sm:col-span-2">
        <Field label={$content.notes}>
          <Textarea
            name="accommodationNotes"
            placeholder={$content.notesPlaceholder}
            value={accommodation.accommodationNotes}
          />
        </Field>
      </div>
    </div>
  {/snippet}
</Section>
