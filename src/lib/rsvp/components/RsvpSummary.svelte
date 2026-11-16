<script lang="ts">
  import { Check, X } from "@lucide/svelte";
  import type { Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { RsvpAnswer } from "#lib/enums.js";
  import { useFormat } from "#lib/i18n/context.js";
  import MemberAvatar from "#lib/user/components/MemberAvatar.svelte";
  import type { Member } from "#lib/user/user.types.js";

  import { rsvpRoster, rsvpSummary } from "../roster";
  import type { MemberRsvp } from "../roster";

  let {
    members,
    rsvps,
    avatars = true,
    children,
  }: {
    members: Member[];
    rsvps: MemberRsvp[];
    avatars?: boolean;
    children?: Snippet;
  } = $props();

  const content = useIntlayer("RsvpSummary");
  const format = useFormat();

  const roster = $derived(rsvpRoster(members, rsvps));
  const summary = $derived(rsvpSummary(members, rsvps));
  const avatarTone = { yes: "success", no: "danger", open: "open" } as const;
  const markTone = { yes: "bg-success", no: "bg-danger" } as const;

  const label = (answer: RsvpAnswer | null) =>
    answer === null ? $content.open : $content.rsvpAnswer[answer];
</script>

<div class="flex items-center gap-3">
  {#if avatars && roster.length > 0}
    <ul aria-label={$content.answers} class="flex shrink-0">
      {#each roster as member, index (member.id)}
        <li class={["relative", index > 0 && "-ml-1"]}>
          <MemberAvatar {member} tone={avatarTone[member.answer ?? "open"]} ringed />
          {#if member.answer}
            {@const Mark = member.answer === "yes" ? Check : X}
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
          <span class="sr-only">
            <span>{member.name}</span> · {label(member.answer)}
            {#if member.answeredBy}
              · {$content.answeredBy({ name: member.answeredBy })}
            {/if}
          </span>
        </li>
      {/each}
    </ul>
  {/if}
  <p class="min-w-0 flex-1 text-sm text-pretty text-muted">
    <span>{$content.inCount({ yes: summary.yes, total: summary.total })}</span>
    {#if summary.declined.length > 0}
      · {$content.declined({
        count: summary.declined.length,
        names: format.list(summary.declined),
      })}
    {/if}
    {#if summary.pending.length > 0}
      · {$content.pending({
        count: summary.pending.length,
        names: format.list(summary.pending),
      })}
    {/if}
    {@render children?.()}
  </p>
</div>
