<script lang="ts">
  import { enhance } from "$app/forms";
  import Button from "@gigorga/ui/Button.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import CloseGigButton from "./CloseGigButton.svelte";
  import { statusChange } from "./statusChange";

  const content = useIntlayer("DecisionFooter");

  let pending = $state(false);
</script>

<div class="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
  <CloseGigButton kind="decline" variant="subtle" />
  <form method="POST" action="?/confirm" use:enhance={statusChange((busy) => (pending = busy))}>
    <Button type="submit" variant="subtle" size="md" disabled={pending} aria-busy={pending}>
      {$content.confirm}
    </Button>
  </form>
</div>
