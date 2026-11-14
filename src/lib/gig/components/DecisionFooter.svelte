<script lang="ts">
  import { enhance } from "$app/forms";
  import Button from "@gigorga/ui/Button.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";
  import type { MemberRsvp } from "#lib/rsvp/roster.js";
  import type { Member } from "#lib/user/user.types.js";

  import { suggestion } from "../status";
  import CloseGigButton from "./CloseGigButton.svelte";
  import { statusChange } from "./statusChange";

  let { members, rsvps }: { members: Member[]; rsvps: MemberRsvp[] } = $props();

  const content = useIntlayer("DecisionFooter");
  const format = useFormat();

  let pending = $state(false);

  const next = $derived(suggestion(members, rsvps));
  const hint = $derived.by(() => {
    if (next.kind === "allIn") {
      return $content.allIn;
    }
    const names = format.list(next.names);
    if (next.kind === "waiting") {
      return $content.waiting({ names });
    }
    return next.names.length === 1 ? $content.outOne({ names }) : $content.outMany({ names });
  });
</script>

{#snippet confirm()}
  <form method="POST" action="?/confirm" use:enhance={statusChange((busy) => (pending = busy))}>
    <Button
      type="submit"
      variant={next.kind === "allIn" ? "primary" : "subtle"}
      size="md"
      disabled={pending}
      aria-busy={pending}
    >
      {next.kind === "allIn" ? $content.confirmGig : $content.confirm}
    </Button>
  </form>
{/snippet}

<div class="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
  <p class={["text-sm", next.kind === "out" ? "text-danger" : "text-muted"]}>{hint}</p>
  <div class="flex flex-wrap gap-2">
    {#if next.kind === "out"}
      {@render confirm()}
      <CloseGigButton kind="decline" emphasis />
    {:else}
      <CloseGigButton kind="decline" />
      {@render confirm()}
    {/if}
  </div>
</div>
