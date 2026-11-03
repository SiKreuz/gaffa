<script lang="ts">
  import { enhance } from "$app/forms";
  import Button from "@gigorga/ui/Button.svelte";
  import { Route } from "@lucide/svelte";

  let { label, disabled = false }: { label: string; disabled?: boolean } = $props();

  let routing = $state(false);
</script>

<form
  method="POST"
  action="?/route"
  use:enhance={() => {
    routing = true;
    return async ({ update }) => {
      await update();
      routing = false;
    };
  }}
>
  <Button type="submit" size="md" loading={routing} {disabled}>
    <Route />
    {label}
  </Button>
</form>
