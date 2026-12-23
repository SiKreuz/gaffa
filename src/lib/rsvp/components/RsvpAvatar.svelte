<script lang="ts">
  import { Check, X } from "@lucide/svelte";

  import MemberAvatar from "#lib/user/components/MemberAvatar.svelte";

  import type { RosterEntry } from "../roster";

  let { member, ringed = false }: { member: RosterEntry; ringed?: boolean } = $props();

  const avatarTone = { yes: "success", no: "danger", open: "open" } as const;
  const markTone = { yes: "bg-success", no: "bg-danger" } as const;
</script>

<span class="relative flex shrink-0">
  <MemberAvatar {member} tone={avatarTone[member.answer ?? "open"]} {ringed} />
  {#if member.answer}
    {const Mark = $derived(member.answer === "yes" ? Check : X)}
    <span
      aria-hidden="true"
      class={[
        "absolute -right-0.5 -bottom-0.5 flex size-3.5 items-center justify-center rounded-full text-surface ring-2 ring-surface [&_svg]:size-2",
        markTone[member.answer],
      ]}
    >
      <Mark strokeWidth={3.5} />
    </span>
  {/if}
</span>
