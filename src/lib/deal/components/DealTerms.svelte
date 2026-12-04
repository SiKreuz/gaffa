<script lang="ts">
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { DealType } from "#lib/enums.js";

  import { dealProfiles, usesMoneyTerms } from "../deal";

  let {
    dealType = $bindable("fixedFee"),
    asked = false,
    errors,
  }: {
    dealType?: DealType;
    asked?: boolean;
    errors: Record<string, string>;
  } = $props();

  const content = useIntlayer("DealTerms");
  const profile = $derived(dealProfiles[dealType]);
</script>

<div class="flex flex-col gap-4">
  <Field label={$content.dealType}>
    <Select name="dealType" options={$content.dealTypes} bind:value={dealType} />
  </Field>
  {#if usesMoneyTerms(profile)}
    <div class="grid gap-4 sm:grid-cols-2">
      {#if profile.fee}
        <Field
          label={asked && profile.fee === "fee"
            ? $content.askedFee
            : $content.feeLabel[profile.fee]}
          error={errors.fee}
        >
          <Input name="fee" inputmode="decimal" />
        </Field>
      {/if}
      {#if profile.doorPercent}
        <Field label={$content.doorPercent} error={errors.doorPercent}>
          <Input name="doorPercent" inputmode="decimal" />
        </Field>
      {/if}
      {#if profile.rent}
        <Field label={$content.rent} error={errors.rent}>
          <Input name="rent" inputmode="decimal" />
        </Field>
      {/if}
    </div>
    <p class="text-xs text-muted">{$content.later}</p>
  {:else}
    <p class="text-sm text-muted">{$content.noAmount}</p>
  {/if}
</div>
