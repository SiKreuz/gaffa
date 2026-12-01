<script lang="ts">
  import AvatarStack from "@gaffa/ui/AvatarStack.svelte";
  import Button from "@gaffa/ui/Button.svelte";
  import Dialog from "@gaffa/ui/Dialog.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { RsvpAnswer } from "#lib/enums.js";
  import type { Member } from "#lib/user/user.types.js";

  import { rsvpRoster, rsvpSummary } from "../roster";
  import type { MemberRsvp } from "../roster";
  import RsvpAvatar from "./RsvpAvatar.svelte";

  let { members, rsvps, title }: { members: Member[]; rsvps: MemberRsvp[]; title: string } =
    $props();

  const content = useIntlayer("RsvpAvatars");

  let open = $state(false);

  const roster = $derived(rsvpRoster(members, rsvps));
  const summary = $derived(rsvpSummary(members, rsvps));
  const count = $derived($content.inCount({ yes: summary.yes, total: summary.total }).value);

  const label = (answer: RsvpAnswer | null) =>
    answer === null ? $content.open : $content.rsvpAnswer[answer];
</script>

<button
  type="button"
  aria-haspopup="dialog"
  class="-m-1 flex cursor-pointer rounded-full p-1 transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
  onclick={() => (open = true)}
>
  <span class="sr-only">{$content.showAnswers({ count })}</span>
  <AvatarStack>
    {#each roster as member (member.id)}
      <RsvpAvatar {member} ringed />
    {/each}
  </AvatarStack>
</button>

<Dialog bind:open {title}>
  <p class="text-sm text-muted">{count}</p>
  <ul aria-label={$content.answers.value} class="flex flex-col gap-3">
    {#each roster as member (member.id)}
      <li class="flex items-center gap-3">
        <RsvpAvatar {member} />
        <span class="flex min-w-0 flex-col">
          <span class="font-medium">{member.name}</span>
          <span class="text-sm text-muted">
            {label(member.answer)}
            {#if member.answeredBy}
              · {$content.answeredBy({ name: member.answeredBy })}
            {/if}
          </span>
        </span>
      </li>
    {/each}
  </ul>
  {#snippet actions()}
    <Button size="md" onclick={() => (open = false)}>{$content.close}</Button>
  {/snippet}
</Dialog>
