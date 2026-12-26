<script lang="ts">
  import { enhance } from "$app/forms";
  import type { SubmitFunction } from "$app/forms";
  import MultiSelect from "@gaffa/ui/MultiSelect.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { bandRoles } from "#lib/enums.js";
  import { pickedRoles } from "#lib/user/roles.js";
  import type { PickableRole } from "#lib/user/roles.js";

  import type { User } from "../user.types";

  let { user }: { user: User } = $props();

  const content = useIntlayer("RolePicker");
  const pickable = [...bandRoles, "crew"] as const;
  const options = $derived(
    pickable.map((role) => ({ value: role, label: $content.role[role].value })),
  );
  const saved = $derived(pickable.filter((role) => user.roles.includes(role)));
  let draft = $state<PickableRole[]>();
  let sent = $state<string>();
  const roles = $derived(draft ?? saved);
  let form: HTMLFormElement;

  function pick(ticked: PickableRole[]) {
    draft = pickedRoles(roles, ticked);
  }

  function forgetDraft() {
    draft = undefined;
    sent = undefined;
  }

  const submit: SubmitFunction =
    () =>
    async ({ result, update }) => {
      if (result.type !== "success") {
        forgetDraft();
      }
      await update({ reset: false });
      if (draft?.join(",") === saved.join(",")) {
        forgetDraft();
      }
    };

  function save() {
    const chosen = roles.join(",");
    if (chosen !== (sent ?? saved.join(","))) {
      sent = chosen;
      form.requestSubmit();
    }
  }
</script>

<form bind:this={form} method="POST" action="?/change" {@attach enhance(submit)}>
  <input type="hidden" name="id" value={user.id} />
  {#each roles as role (role)}<input type="hidden" name={role} value="on" />{/each}
  <MultiSelect
    {options}
    bind:value={() => roles, pick}
    placeholder={$content.role.viewer}
    label={$content.roles({ name: user.name || user.email })}
    onclose={save}
    size="sm"
    class="w-44"
  />
</form>
