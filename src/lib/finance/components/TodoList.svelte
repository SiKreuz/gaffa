<script lang="ts">
  import { resolve } from "$app/paths";
  import Fact from "@gaffa/ui/Fact.svelte";
  import FactList from "@gaffa/ui/FactList.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import Switch from "@gaffa/ui/Switch.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { sectionErrors } from "#lib/forms.js";
  import type { FormFailure } from "#lib/forms.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { UserId } from "#lib/ids.js";

  import { forPerson, todoGroups, todoPeople, todoStats } from "../todo";
  import type { TodoEntry } from "../todo.types";
  import TodoGroup from "./TodoGroup.svelte";

  let {
    entries,
    filter,
    form = null,
  }: {
    entries: TodoEntry[];
    filter: { done: boolean; person: UserId | null };
    form?: Partial<FormFailure> | null;
  } = $props();

  const content = useIntlayer("TodoList");
  const format = useFormat();

  const shown = $derived(forPerson(entries, filter.person));
  const groups = $derived(todoGroups(shown));
  const stats = $derived(todoStats(shown));
  const errors = $derived(sectionErrors(form, "todo"));
  let announcement = $state("");
  const personOptions = $derived({
    "": $content.everyone.value,
    ...Object.fromEntries(todoPeople(entries).map((person) => [person.id, person.name])),
  });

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
      {#if stats.owed > 0}
        <span class="text-xs text-muted"
          >{$content.owed({ amount: format.amount(stats.owed) })}</span
        >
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

  {#if groups.length === 0}
    <p class="text-sm text-muted">
      {filter.person === null ? $content.allDone : $content.noMatch}
    </p>
  {:else}
    {#each groups as group (group.key)}
      <TodoGroup {group} hidesDone={!filter.done} onresult={(said) => (announcement = said)} />
    {/each}
  {/if}
</section>
