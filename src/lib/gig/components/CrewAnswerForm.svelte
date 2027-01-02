<script lang="ts">
  import { resolve } from "$app/paths";
  import Button from "@gaffa/ui/Button.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { Check, X } from "@lucide/svelte";
  import type { Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import SaveFailed from "#lib/components/SaveFailed.svelte";
  import { enhance } from "#lib/enhance.js";
  import type { SaveFailure } from "#lib/enhance.js";
  import type { RsvpAnswer } from "#lib/enums.js";
  import { failureMessage } from "#lib/forms.js";
  import type { GigId } from "#lib/ids.js";

  let {
    gigId,
    title = "",
    answer,
    children,
  }: {
    gigId: GigId;
    title?: string;
    answer: RsvpAnswer | null;
    children?: Snippet<[RsvpAnswer | null]>;
  } = $props();

  const content = useIntlayer("CrewAnswerForm");

  let shown = $derived(answer);
  let error: string | null = $state(null);
  let failure: SaveFailure | null = $state(null);

  const choices = [
    { value: "yes", icon: Check, tone: "success" },
    { value: "no", icon: X, tone: "danger" },
  ] as const;
</script>

<form
  method="POST"
  action="{resolve('/gigs/[id]', { id: gigId })}?/crewAnswer"
  class="flex flex-col gap-2"
  {@attach enhance(
    ({ formData }) => {
      const given = formData.get("answer");
      if (given === "yes" || given === "no") {
        shown = given;
      }
      error = null;
      return async ({ result, update }) => {
        await update({ reset: false, navigate: false });
        if (result.type !== "success") {
          shown = answer;
        }
        error = result.type === "failure" ? failureMessage(result.data) : null;
      };
    },
    {
      repeat: children === undefined,
      onfailure: (next) => {
        failure = next;
      },
    },
  )}
>
  {#if children}
    {@render children(shown)}
  {:else}
    <div role="group" aria-label={$content.question({ title }).value} class="flex gap-2">
      {#each choices as { value, icon: Icon, tone } (value)}
        <Button
          type="submit"
          name="answer"
          {value}
          aria-pressed={shown === value}
          variant="toggle"
          {tone}
          size="md"
        >
          <Icon />
          {$content[value]}
        </Button>
      {/each}
    </div>
  {/if}
  {#if error}<Message tone="danger">{error}</Message>{/if}
  <SaveFailed {failure} />
</form>
