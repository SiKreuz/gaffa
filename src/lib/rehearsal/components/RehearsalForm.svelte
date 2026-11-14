<script lang="ts">
  import Card from "@gigorga/ui/Card.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import SectionForm from "#lib/components/SectionForm.svelte";

  import RehearsalFields from "./RehearsalFields.svelte";

  let {
    errors,
    onsaved,
    oncancel,
  }: { errors: Record<string, string>; onsaved: () => void; oncancel: () => void } = $props();

  const content = useIntlayer("RehearsalForm");
</script>

<Card as="section" aria-labelledby="new-rehearsal" padding="md" class="flex flex-col gap-4">
  <h2 id="new-rehearsal" class="font-semibold">{$content.newRehearsal}</h2>
  <SectionForm action="?/create" {onsaved} {oncancel}>
    <RehearsalFields {errors} />
  </SectionForm>
</Card>
