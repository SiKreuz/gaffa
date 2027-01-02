<script lang="ts">
  import ColumnListRow from "@gaffa/ui/ColumnListRow.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import { ArrowRight, Check } from "@lucide/svelte";
  import type { Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { enhance } from "#lib/enhance.js";
  import type { SaveOptions } from "#lib/enhance.js";
  import { useLocale } from "#lib/i18n/context.js";

  import { dueLabel, urgency } from "../checklist";
  import type { CheckSection } from "../checklist.types";
  import type { ResolvedChecklistItem, RowDetails } from "../checks";

  let {
    item,
    dueDate,
    today,
    details,
    action = "?/toggleChecklistItem",
    linkBase = "",
    ontoggle,
    onfailure,
    onlink,
    meta,
  }: {
    item: ResolvedChecklistItem;
    dueDate: string | null;
    today: string;
    details: RowDetails;
    action?: string;
    linkBase?: string;
    ontoggle?: (done: boolean) => void;
    onfailure?: SaveOptions["onfailure"];
    onlink?: (section: CheckSection) => void;
    meta?: Snippet;
  } = $props();

  const content = useIntlayer("ChecklistRow");
  const locale = useLocale();

  const level = $derived(item.done ? null : urgency(dueDate, today));
  const due = $derived(
    item.done || dueDate === null ? null : dueLabel(dueDate, today, locale.current),
  );
</script>

<ColumnListRow class="flex flex-wrap items-start gap-x-3 gap-y-1 py-1.5">
  {#if item.kind === "derived"}
    <span
      class={[
        "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border-2 border-dashed",
        item.done ? "border-success text-success" : "border-border",
      ]}
      title={$content.checksItself}
    >
      {#if item.done}<Check class="size-3.5" aria-hidden="true" />{/if}
      <span class="sr-only">
        {item.done ? $content.doneChecksItself : $content.openChecksItself}
      </span>
    </span>
  {:else}
    <form
      method="POST"
      {action}
      class="contents"
      {@attach enhance(
        () => {
          const done = !item.done;
          return async ({ result, update }) => {
            if (result.type === "success") ontoggle?.(done);
            await update();
          };
        },
        { onfailure },
      )}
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
  <span class="flex min-w-0 flex-1 flex-col lg:flex-row lg:flex-wrap lg:items-baseline lg:gap-x-2">
    <span class={["text-sm", item.done && "text-muted line-through"]}>{item.label}</span>
    {#if details.doneBy}
      <span class="text-xs text-muted">{$content.doneBy({ name: details.doneBy })}</span>
    {/if}
    {#if details.effect}
      <span class="text-xs text-muted">{$content.effect[details.effect]}</span>
    {/if}
    {#if details.link}
      {const { section } = $derived(details.link)}
      <Link
        href="{linkBase}#{section}"
        onclick={() => onlink?.(section)}
        variant="accent"
        class="inline-flex items-center gap-1 text-xs"
      >
        {$content.hint[details.link.hint]} · {$content.section[details.link.section]}
        <ArrowRight class="size-3" aria-hidden="true" />
      </Link>
    {/if}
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
