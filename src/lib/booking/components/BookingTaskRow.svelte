<script lang="ts">
  import { resolve } from "$app/paths";
  import ColumnListRow from "@gaffa/ui/ColumnListRow.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import type { Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { dueLabel, urgency } from "#lib/checklist/checklist.js";
  import { enhance } from "#lib/enhance.js";
  import { useFormat, useLocale } from "#lib/i18n/context.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import type { BookingTask } from "../booking.types";

  let {
    task,
    today,
    grouped = false,
    meta,
  }: { task: BookingTask; today: string; grouped?: boolean; meta?: Snippet } = $props();

  const content = useIntlayer("BookingTaskRow");
  const format = useFormat();
  const locale = useLocale();

  const label = $derived.by(() => {
    if (task.kind === "engineerOut") {
      return $content.engineerOut({ names: format.list(task.names) }).value;
    }
    return task.kind === "followUp"
      ? $content.followUp({ venue: task.venue }).value
      : $content.tellVenue({ venue: task.venue }).value;
  });
  const section = $derived(task.kind === "engineerOut" ? "tech" : "request");
  const action = $derived(
    `?${grouped ? "group=gig&" : ""}/${task.kind === "followUp" ? "followedUp" : "venueTold"}`,
  );
  const level = $derived(urgency(task.dueDate, today));
  const due = $derived(task.dueDate ? dueLabel(task.dueDate, today, locale.current) : null);

  let pending = $state(false);
</script>

<ColumnListRow class="flex flex-wrap items-start gap-x-3 gap-y-1 py-1.5">
  {#if allowed("edit") && task.kind !== "engineerOut"}
    <form
      method="POST"
      {action}
      class="contents"
      {@attach enhance(() => {
        pending = true;
        return async ({ update }) => {
          await update();
          pending = false;
        };
      })}
    >
      <input type="hidden" name="id" value={task.gig.id} />
      <button
        type="submit"
        disabled={pending}
        aria-label={$content.done({ task: label }).value}
        class="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border-2 border-border transition-colors hover:border-accent"
      ></button>
    </form>
  {:else if meta || task.kind === "engineerOut"}
    <span class="size-5 shrink-0"></span>
  {/if}
  <span class="min-w-0 flex-1 text-sm">
    <Link href="{resolve('/gigs/[id]', { id: task.gig.id })}#{section}" variant="quiet"
      >{label}</Link
    >
  </span>
  {#if meta}
    <span class="order-last min-w-0 basis-full pl-8 lg:order-none lg:basis-auto lg:pl-0">
      {@render meta()}
    </span>
  {/if}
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
  {:else if meta}
    <span></span>
  {/if}
</ColumnListRow>
