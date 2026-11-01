<script lang="ts">
  import { enhance } from "$app/forms";
  import { Check } from "@lucide/svelte";

  import { dueLabel, urgency } from "../checklist";
  import type { ResolvedChecklistItem, RowDetails } from "../checks";

  let {
    item,
    dueDate,
    today,
    details,
    action = "?/toggleChecklistItem",
    linkBase = "",
    ontoggle,
  }: {
    item: ResolvedChecklistItem;
    dueDate: string | null;
    today: string;
    details: RowDetails;
    action?: string;
    linkBase?: string;
    ontoggle?: (done: boolean) => void;
  } = $props();

  const level = $derived(item.done ? null : urgency(dueDate, today));
  const due = $derived(item.done || dueDate === null ? null : dueLabel(dueDate, today));
</script>

<div class="flex items-start gap-3 py-1.5">
  {#if item.kind === "derived"}
    <span
      class={[
        "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border-2 border-dashed",
        item.done ? "border-success text-success" : "border-border",
      ]}
      title="Hakt sich automatisch ab"
    >
      {#if item.done}<Check class="size-3.5" aria-hidden="true" />{/if}
      <span class="sr-only">{item.done ? "erledigt" : "offen"}, hakt sich automatisch ab</span>
    </span>
  {:else}
    <form
      method="POST"
      {action}
      class="contents"
      use:enhance={() => {
        const done = !item.done;
        return async ({ result, update }) => {
          if (result.type === "success") ontoggle?.(done);
          await update();
        };
      }}
    >
      <input type="hidden" name="id" value={item.id} />
      <input type="hidden" name="done" value={item.done ? "" : "on"} />
      <button
        type="submit"
        aria-pressed={item.done}
        aria-label={item.label}
        class={[
          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors",
          item.done
            ? "border-accent bg-accent text-accent-contrast"
            : "border-border hover:border-accent",
        ]}
      >
        {#if item.done}<Check class="size-3.5" aria-hidden="true" />{/if}
      </button>
    </form>
  {/if}
  <span class="flex min-w-0 flex-1 flex-col">
    <span class={["text-sm", item.done && "text-muted line-through"]}>{item.label}</span>
    {#if details.note}<span class="text-xs text-muted">{details.note}</span>{/if}
    {#if details.link}
      <a href="{linkBase}#{details.link.section}" class="text-xs text-accent hover:underline">
        {details.link.text} →
      </a>
    {/if}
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
