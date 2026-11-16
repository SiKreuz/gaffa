<script lang="ts">
  import Field from "@gigorga/ui/Field.svelte";
  import Input from "@gigorga/ui/Input.svelte";
  import { Palette } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import SectionCard from "#lib/components/SectionCard.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";

  import type { Branding } from "../settings.types";

  let { branding, errors }: { branding: Branding; errors: Record<string, string> } = $props();

  const content = useIntlayer("BrandingCard");
</script>

<SectionCard
  id="branding"
  title={$content.title.value}
  icon={Palette}
  description={$content.description}
>
  <SectionForm action="?/branding">
    <Field label={$content.bandName} hint={$content.bandNameHint} error={errors.bandName}>
      <Input name="bandName" value={branding.bandName} maxlength={60} required />
    </Field>
  </SectionForm>
</SectionCard>
