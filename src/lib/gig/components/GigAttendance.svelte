<script lang="ts">
  import Card from "@gaffa/ui/Card.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import RsvpAvatars from "#lib/rsvp/components/RsvpAvatars.svelte";
  import type { MemberRsvp } from "#lib/rsvp/roster.js";
  import type { Member } from "#lib/user/user.types.js";

  let { members, answers }: { members: Member[]; answers: MemberRsvp[] } = $props();

  const content = useIntlayer("GigAttendance");
  const uid = $props.id();
</script>

<Card
  as="section"
  padding="md"
  aria-labelledby={uid}
  class="flex flex-wrap items-center justify-between gap-3"
>
  <h2 id={uid} class="font-semibold">{$content.heading}</h2>
  <RsvpAvatars {members} rsvps={answers} title={$content.heading.value} />
</Card>
