<script lang="ts">
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import { Wallet } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import SectionCard from "#lib/components/SectionCard.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import { useFormat } from "#lib/i18n/context.js";

  import type { Settings } from "../settings.types";

  let {
    settings,
    errors,
  }: {
    settings: Pick<Settings, "bandCutPercent" | "engineerMinimum">;
    errors: Record<string, string>;
  } = $props();

  const content = useIntlayer("FinanceSettingsCard");
  const format = useFormat();
</script>

<SectionCard
  id="finance"
  title={$content.title.value}
  icon={Wallet}
  description={$content.description}
>
  <SectionForm action="?/finance">
    <div class="grid gap-4 sm:grid-cols-2">
      <Field
        label={$content.bandCutPercent}
        hint={$content.bandCutHint}
        error={errors.bandCutPercent}
      >
        <Input
          name="bandCutPercent"
          inputmode="decimal"
          value={format.number(settings.bandCutPercent)}
          class="max-w-24"
        />
      </Field>
      <Field
        label={$content.engineerMinimum}
        hint={$content.engineerMinimumHint}
        error={errors.engineerMinimum}
      >
        <Input
          name="engineerMinimum"
          inputmode="decimal"
          value={format.number(settings.engineerMinimum)}
          class="max-w-32"
        />
      </Field>
    </div>
  </SectionForm>
</SectionCard>
