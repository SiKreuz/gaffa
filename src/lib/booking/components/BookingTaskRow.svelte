<script lang="ts">
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import Link from "@gaffa/ui/Link.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { dueLabel, urgency } from "#lib/checklist/checklist.js";
  import { useLocale } from "#lib/i18n/context.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import type { BookingTask } from "../booking.types";

  let {
    task,
    today,
    grouped = false,
  }: { task: BookingTask; today: string; grouped?: boolean } = $props();

  const content = useIntlayer("BookingTaskRow");
  const locale = useLocale();

  const label = $derived(
    task.kind === "followUp"
      ? $content.followUp({ venue: task.venue }).value
      : $content.tellVenue({ venue: task.venue }).value,
  );
  const action = $derived(
    `?${grouped ? "group=gig&" : ""}/${task.kind === "followUp" ? "followedUp" : "venueTold"}`,
  );
  const level = $derived(urgency(task.dueDate, today));
  const due = $derived(task.dueDate ? dueLabel(task.dueDate, today, locale.current) : null);

  let pending = $state(false);
</script>

<div class="flex items-start gap-3 py-1.5">
  {#if allowed("edit")}
    <form
      method="POST"
      {action}
      class="contents"
      use:enhance={() => {
        pending = true;
        return async ({ update }) => {
          await update();
          pending = false;
        };
      }}
    >
      <input type="hidden" name="id" value={task.gig.id} />
      <button
        type="submit"
        disabled={pending}
        aria-label={$content.done({ task: label }).value}
        class="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border-2 border-border transition-colors hover:border-accent"
      ></button>
    </form>
  {/if}
  <span class="min-w-0 flex-1 text-sm">
    <Link href="{resolve('/gigs/[id]', { id: task.gig.id })}#request" variant="quiet">{label}</Link>
  </span>
  {#if due}
    <span
      class={[
        "shrink-0 text-xs tabular-nums",
        level === "overdue" && "font-medium text-danger",
        level === "soon" && "font-medium text-warning",
        level === "later" && "text-muted",
      ]}
    >
      {due}
    </span>
  {/if}
</div>
