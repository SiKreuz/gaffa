<script lang="ts">
  import { enhance } from "$app/forms";
  import Checkbox from "@gaffa/ui/Checkbox.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { bandRoles } from "#lib/enums.js";

  import type { User } from "../user.types";

  let { user }: { user: User } = $props();

  const content = useIntlayer("RolePicker");
  const crew = $derived(user.roles.includes("crew"));

  const submit = (event: Event & { currentTarget: HTMLInputElement }) =>
    event.currentTarget.form?.requestSubmit();
</script>

<form method="POST" action="?/change" use:enhance>
  <input type="hidden" name="id" value={user.id} />
  <fieldset class="flex flex-wrap items-center gap-x-4 gap-y-1.5">
    <legend class="sr-only">{$content.roles({ name: user.name || user.email })}</legend>
    {#each bandRoles as role (role)}
      <Checkbox
        name={role}
        label={$content.role[role].value}
        checked={user.roles.includes(role)}
        disabled={crew}
        onchange={submit}
      />
    {/each}
    <Checkbox name="crew" label={$content.role.crew.value} checked={crew} onchange={submit} />
  </fieldset>
</form>
