<script lang="ts">
  import Card from "@gaffa/ui/Card.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import RadioCard from "@gaffa/ui/RadioCard.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { newGigStages } from "../newGig.schema";
  import type { NewGigStage } from "../newGig.schema";

  let { stage, onchange }: { stage: NewGigStage; onchange: (stage: NewGigStage) => void } =
    $props();

  const content = useIntlayer("NewGigStagePicker");
</script>

<Card padding="lg">
  <fieldset class="flex flex-col gap-2">
    <Label as="legend" class="mb-2">{$content.legend}</Label>
    <div class="grid gap-2 sm:grid-cols-3">
      {#each newGigStages as value (value)}
        <RadioCard
          name="stage"
          {value}
          group={stage}
          onchange={() => onchange(value)}
          label={$content.stage[value]}
          description={$content.description[value]}
        />
      {/each}
    </div>
  </fieldset>
</Card>
