<script lang="ts">
  import IconButton from "@gigorga/ui/IconButton.svelte";
  import Input from "@gigorga/ui/Input.svelte";
  import { Plus, X } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { addRole, roleLabel } from "#lib/contact/contact.js";
  import { useLocale } from "#lib/i18n/context.js";

  let { roles = $bindable([]) }: { roles?: string[] } = $props();

  const content = useIntlayer("RolesInput");
  const locale = useLocale();
  const suggestions = $props.id();
  let draft = $state("");
  const posted = $derived(JSON.stringify(addRole(roles, draft)));

  function add() {
    roles = addRole(roles, draft);
    draft = "";
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    add();
  }
</script>

<input type="hidden" name="roles" value={posted} />

<div class="flex flex-wrap items-center gap-2">
  {#each roles as role, index (index)}
    <span class="chip gap-1"
      >{roleLabel(role, locale.current)}<button
        type="button"
        class="hover:text-danger"
        aria-label={$content.removeRole({ role: roleLabel(role, locale.current) })}
        onclick={() => (roles = roles.toSpliced(index, 1))}><X class="size-3" /></button
      ></span
    >
  {/each}
  <div class="flex min-w-40 flex-1 items-center gap-1">
    <Input
      bind:value={draft}
      {onkeydown}
      list={suggestions}
      placeholder={$content.role}
      aria-label={$content.role}
    />
    <IconButton label={$content.addRole} onclick={add}><Plus /></IconButton>
  </div>
  <datalist id={suggestions}>
    {#each Object.values($content.contactRole) as label (label)}<option value={label}
      ></option>{/each}
  </datalist>
</div>
