<script lang="ts">
  import type { SubmitFunction } from "$app/forms";
  import Button from "@gaffa/ui/Button.svelte";
  import Dialog from "@gaffa/ui/Dialog.svelte";
  import MultiSelect from "@gaffa/ui/MultiSelect.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { enhance } from "#lib/enhance.js";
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
  const name = $derived(user.name || user.email);
  let confirmingCrew = $state(false);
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

  function submitRoles() {
    sent = roles.join(",");
    form.requestSubmit();
  }

  function save() {
    if (roles.join(",") === (sent ?? saved.join(","))) {
      return;
    }
    if (roles.includes("crew") && !saved.includes("crew")) {
      confirmingCrew = true;
    } else {
      submitRoles();
    }
  }

  function confirmCrew() {
    confirmingCrew = false;
    submitRoles();
  }

  function dismissCrew(open: boolean) {
    if (confirmingCrew && !open) {
      confirmingCrew = false;
      forgetDraft();
    }
  }
</script>

<form bind:this={form} method="POST" action="?/change" {@attach enhance(submit, { repeat: true })}>
  <input type="hidden" name="id" value={user.id} />
  {#each roles as role (role)}<input type="hidden" name={role} value="on" />{/each}
  <MultiSelect
    {options}
    bind:value={() => roles, pick}
    placeholder={$content.role.viewer}
    label={$content.roles({ name })}
    onclose={save}
    size="sm"
    class="w-44"
  />
</form>

<Dialog
  bind:open={() => confirmingCrew, dismissCrew}
  title={$content.makeCrewTitle({ name }).value}
>
  <p class="text-sm">{$content.crewLoses({ name })}</p>
  {#snippet actions()}
    <Button onclick={() => dismissCrew(false)}>{$content.cancel}</Button>
    <Button variant="danger" onclick={confirmCrew}>{$content.makeCrew}</Button>
  {/snippet}
</Dialog>
