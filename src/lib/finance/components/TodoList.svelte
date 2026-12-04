<script lang="ts">
  import { resolve } from "$app/paths";
  import Fact from "@gaffa/ui/Fact.svelte";
  import FactList from "@gaffa/ui/FactList.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import MetaItem from "@gaffa/ui/MetaItem.svelte";
  import MetaLine from "@gaffa/ui/MetaLine.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import Switch from "@gaffa/ui/Switch.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { sectionErrors } from "#lib/forms.js";
  import type { FormFailure } from "#lib/forms.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { UserId } from "#lib/ids.js";

  import type { Invoice } from "../invoice.types";
  import { forPerson, todoGroups, todoPeople, todoStats } from "../todo";
  import type { TodoEntry } from "../todo.types";
  import { invoicePeople, invoicesOf, todoItems, withInvoiceStats } from "../todoInvoices";
  import type { TodoKind } from "../todoInvoices";
  import InvoiceTodo from "./InvoiceTodo.svelte";
  import TodoGroup from "./TodoGroup.svelte";
  import UninvoicedShares from "./UninvoicedShares.svelte";

  let {
    entries,
    invoices = [],
    uninvoiced = [],
    filter,
    form = null,
  }: {
    entries: TodoEntry[];
    invoices?: Invoice[];
    uninvoiced?: { person: Invoice["person"]; amount: number }[];
    filter: { done: boolean; person: UserId | null; kind?: TodoKind | null };
    form?: Partial<FormFailure> | null;
  } = $props();

  const content = useIntlayer("TodoList");
  const format = useFormat();

  const shown = $derived(forPerson(entries, filter.person));
  const shownInvoices = $derived(invoicesOf(invoices, filter.person));
  const groups = $derived(todoItems(todoGroups(shown), shownInvoices, filter.kind ?? null));
  const stats = $derived(
    withInvoiceStats(
      todoStats(filter.kind === "invoices" ? [] : shown),
      filter.kind === "entries" ? [] : shownInvoices,
    ),
  );
  const errors = $derived(sectionErrors(form, "todo"));
  let announcement = $state("");
  const personOptions = $derived({
    "": $content.everyone.value,
    ...Object.fromEntries(
      [...todoPeople(entries), ...invoicePeople(invoices)].map((person) => [
        person.id,
        person.name,
      ]),
    ),
  });
  const kindOptions = $derived({
    "": $content.kinds.all.value,
    entries: $content.kinds.entries.value,
    invoices: $content.kinds.invoices.value,
  });
  const owing = $derived(
    filter.person === null
      ? uninvoiced
      : uninvoiced.filter((line) => line.person.id === filter.person),
  );

  function submitNow(event: Event & { currentTarget: HTMLInputElement | HTMLSelectElement }) {
    event.currentTarget.form?.requestSubmit();
  }
</script>

<section
  aria-label={$content.title}
  tabindex="-1"
  data-todo-list
  class="flex flex-col gap-4 outline-none"
>
  <FactList columns={3} class="grid-cols-3">
    <Fact label={$content.unfiled}>
      <span class="text-lg font-semibold tabular-nums">{stats.unfiled}</span>
    </Fact>
    <Fact label={$content.unbooked}>
      <span class="text-lg font-semibold tabular-nums">{stats.unbooked}</span>
    </Fact>
    <Fact label={$content.unsettled}>
      <span class="text-lg font-semibold tabular-nums">{stats.unsettled}</span>
      {#if stats.owed > 0 || stats.toPay > 0 || stats.payOut > 0}
        <MetaLine class="text-xs text-muted">
          {#if stats.owed > 0}
            <MetaItem>{$content.owed({ amount: format.amount(stats.owed) })}</MetaItem>
          {/if}
          {#if stats.toPay > 0}
            <MetaItem>{$content.toPay({ amount: format.amount(stats.toPay) })}</MetaItem>
          {/if}
          {#if stats.payOut > 0}
            <MetaItem>{$content.payOut({ amount: format.amount(stats.payOut) })}</MetaItem>
          {/if}
        </MetaLine>
      {/if}
    </Fact>
  </FactList>

  <form
    method="GET"
    action={resolve("/finances")}
    aria-label={$content.filters}
    class="flex flex-wrap items-end gap-x-6 gap-y-3"
    data-sveltekit-keepfocus
    data-sveltekit-noscroll
  >
    <input type="hidden" name="view" value="todo" />
    <Field label={$content.person} class="w-48">
      <Select
        size="sm"
        name="person"
        options={personOptions}
        value={filter.person ?? ""}
        onchange={submitNow}
      />
    </Field>
    <Field label={$content.kind} class="w-56">
      <Select
        size="sm"
        name="kind"
        options={kindOptions}
        value={filter.kind ?? ""}
        onchange={submitNow}
      />
    </Field>
    <Switch
      name="done"
      value="1"
      label={$content.showDone}
      checked={filter.done}
      onchange={submitNow}
    />
  </form>

  <p role="status" class="sr-only">{announcement}</p>
  {#if errors._}
    <Message tone="danger">{errors._}</Message>
  {/if}

  {#if owing.length > 0 && filter.kind !== "entries"}
    <UninvoicedShares people={owing} />
  {/if}

  {#if groups.length === 0}
    <p class="text-sm text-muted">
      {filter.person === null && !filter.kind ? $content.allDone : $content.noMatch}
    </p>
  {:else}
    {#each groups as group (group.key)}
      {#if group.kind === "invoice"}
        <InvoiceTodo
          invoice={group.invoice}
          hidesDone={!filter.done}
          onresult={(said) => (announcement = said)}
        />
      {:else}
        <TodoGroup {group} hidesDone={!filter.done} onresult={(said) => (announcement = said)} />
      {/if}
    {/each}
  {/if}
</section>
