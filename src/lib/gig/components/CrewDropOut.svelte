<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import { Check, X } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { RsvpAnswer } from "#lib/enums.js";
  import type { GigId } from "#lib/ids.js";

  import CrewAnswerForm from "./CrewAnswerForm.svelte";

  let { gigId, answer }: { gigId: GigId; answer: RsvpAnswer | null } = $props();

  const content = useIntlayer("CrewDropOut");
</script>

<section aria-labelledby="rsvp" class="rounded-2xl bg-surface p-4">
  <CrewAnswerForm {gigId} {answer}>
    {#snippet children(shown)}
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex min-w-0 flex-col">
          <h2 id="rsvp" class="font-semibold">
            {shown === "no" ? $content.out : $content.assigned}
          </h2>
          <p class="text-sm text-muted">{shown === "no" ? $content.outHint : $content.hint}</p>
        </div>
        <Button type="submit" name="answer" value={shown === "no" ? "yes" : "no"} size="md">
          {#if shown === "no"}<Check />{$content.takeBack}{:else}<X />{$content.dropOut}{/if}
        </Button>
      </div>
    {/snippet}
  </CrewAnswerForm>
</section>
