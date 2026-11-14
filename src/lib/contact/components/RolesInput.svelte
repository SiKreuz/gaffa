<script lang="ts">
  import MultiSelect from "@gigorga/ui/MultiSelect.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { ContactRole } from "#lib/enums.js";
  import { contactRoles } from "#lib/enums.js";

  let { roles = $bindable([]), labelledBy }: { roles?: ContactRole[]; labelledBy?: string } =
    $props();

  const content = useIntlayer("RolesInput");
  const options = $derived(
    contactRoles.map((role) => ({ value: role, label: $content.contactRole[role] })),
  );
</script>

<input type="hidden" name="roles" value={JSON.stringify(roles)} />

<MultiSelect
  {options}
  bind:value={roles}
  placeholder={$content.choose}
  label={labelledBy === undefined ? $content.roles : undefined}
  aria-labelledby={labelledBy}
/>
