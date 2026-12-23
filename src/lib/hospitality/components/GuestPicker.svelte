<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import { Check } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { UserId } from "#lib/ids.js";
  import MemberAvatar from "#lib/user/components/MemberAvatar.svelte";
  import type { Member } from "#lib/user/user.types.js";

  let {
    candidates,
    guestIds,
    elsewhere,
    ontoggle,
  }: {
    candidates: Member[];
    guestIds: UserId[];
    elsewhere: Partial<Record<UserId, string>>;
    ontoggle: (userId: UserId) => void;
  } = $props();

  const content = useIntlayer("GuestPicker");
  const labelId = $props.id();
</script>

<div class="flex flex-col gap-2">
  <Label id={labelId}>{$content.label}</Label>
  {#if candidates.length === 0}
    <p class="text-sm text-muted">{$content.nobody}</p>
  {:else}
    <div role="group" aria-labelledby={labelId} class="flex flex-wrap gap-2">
      {#each candidates as member (member.id)}
        {const sleepsHere = $derived(guestIds.includes(member.id))}
        {const otherSpot = $derived(elsewhere[member.id])}
        <Button
          variant="toggle"
          size="md"
          aria-pressed={sleepsHere}
          onclick={() => ontoggle(member.id)}
        >
          <MemberAvatar {member} />
          {member.name}
          {#if sleepsHere}
            <Check />
          {:else if otherSpot === undefined}
            <span class="text-xs font-normal text-warning">{$content.unplaced}</span>
          {:else}
            <span class="text-xs font-normal text-muted">{otherSpot}</span>
          {/if}
        </Button>
      {/each}
    </div>
  {/if}
</div>
