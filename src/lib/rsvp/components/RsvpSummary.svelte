<script lang="ts">
  import type { Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { RsvpAnswer } from "#lib/enums.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { Member } from "#lib/user/user.types.js";

  import { rsvpRoster, rsvpSummary } from "../roster";
  import type { MemberRsvp } from "../roster";
  import RsvpAvatar from "./RsvpAvatar.svelte";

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

  const label = (answer: RsvpAnswer | null) =>
    answer === null ? $content.open : $content.rsvpAnswer[answer];
</script>

<div class="flex items-center gap-3">
  {#if avatars && roster.length > 0}
    <ul aria-label={$content.answers} class="flex shrink-0">
      {#each roster as member, index (member.id)}
        <li class={["flex", index > 0 && "-ml-1"]}>
          <RsvpAvatar {member} ringed />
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
