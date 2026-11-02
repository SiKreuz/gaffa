<script lang="ts">
  import { enhance } from "$app/forms";
  import { Check, X } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { RsvpAnswer } from "#lib/labels.js";
  import type { Member } from "#lib/user/user.types.js";

  import type { GigRsvp } from "../gig.types";
  import { answerOf, rsvpRoster, withAnswer, yesCount } from "../rsvp";

  let {
    members,
    rsvps,
    userId,
  }: {
    members: Member[];
    rsvps: GigRsvp[];
    userId: string;
  } = $props();

  const content = useIntlayer("RsvpBlock");

  let answers = $derived(rsvps);
  const mine = $derived(answerOf(answers, userId));
  const roster = $derived(rsvpRoster(members, answers));
  const choices: { answer: RsvpAnswer; icon: typeof Check }[] = [
    { answer: "yes", icon: Check },
    { answer: "no", icon: X },
  ];
</script>

<section aria-labelledby="rsvp" class="flex flex-col gap-3 rounded-2xl bg-surface p-4">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div class="flex flex-col">
      <h2 id="rsvp" class="font-semibold">{$content.heading}</h2>
      <p class="text-sm text-muted">
        {$content.inCount({ yes: yesCount(answers), total: members.length })}
      </p>
    </div>
    <form
      method="POST"
      action="?/rsvp"
      class="flex gap-2"
      use:enhance={({ formData }) => {
        const answer = formData.get("answer");
        if (answer === "yes" || answer === "no") answers = withAnswer(answers, userId, answer);
        return async ({ update }) => {
          await update({ reset: false });
        };
      }}
    >
      {#each choices as { answer, icon: Icon } (answer)}
        <button
          type="submit"
          name="answer"
          value={answer}
          aria-pressed={mine === answer}
          class={[
            "btn h-9 px-3",
            mine === answer && answer === "yes" && "bg-success text-surface",
            mine === answer && answer === "no" && "bg-danger text-surface",
            mine !== answer && "bg-surface-2 hover:bg-border",
          ]}
        >
          <Icon class="size-4" aria-hidden="true" />
          {$content.rsvpAnswer[answer]}
        </button>
      {/each}
    </form>
  </div>
  <ul aria-label={$content.answers} class="flex flex-wrap gap-2">
    {#each roster as member (member.id)}
      <li
        class={[
          "chip",
          member.answer === "yes" && "bg-success-soft text-success",
          member.answer === "no" && "bg-danger-soft text-danger",
          member.answer === null && "bg-surface-2 text-muted",
        ]}
      >
        <span class="font-medium">{member.name}</span>
        <span>· {member.answer === null ? $content.open : $content.rsvpAnswer[member.answer]}</span>
      </li>
    {/each}
  </ul>
</section>
