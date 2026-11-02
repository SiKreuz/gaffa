<script lang="ts">
  import { Plus, X } from "@lucide/svelte";

  import { addRole, roleLabel } from "#lib/contact/contact.js";
  import { contactRoles } from "#lib/labels.js";

  let { roles = $bindable([]) }: { roles?: string[] } = $props();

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
      >{roleLabel(role)}<button
        type="button"
        class="hover:text-danger"
        aria-label="{roleLabel(role)} entfernen"
        onclick={() => (roles = roles.toSpliced(index, 1))}><X class="size-3" /></button
      ></span
    >
  {/each}
  <div class="flex min-w-40 flex-1 items-center gap-1">
    <input
      bind:value={draft}
      {onkeydown}
      list={suggestions}
      class="input"
      placeholder="Rolle"
      aria-label="Rolle"
    />
    <button type="button" class="btn-icon" aria-label="Rolle hinzufügen" onclick={add}
      ><Plus class="size-4" /></button
    >
  </div>
  <datalist id={suggestions}>
    {#each Object.values(contactRoles) as label (label)}<option value={label}></option>{/each}
  </datalist>
</div>
