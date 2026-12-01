<script lang="ts">
  import { beforeNavigate, goto } from "$app/navigation";
  import Button from "@gaffa/ui/Button.svelte";
  import Dialog from "@gaffa/ui/Dialog.svelte";
  import { useIntlayer } from "svelte-intlayer";

  let { dirty }: { dirty: boolean } = $props();

  const content = useIntlayer("UnsavedChangesGuard");

  let open = $state(false);
  let proceed: (() => unknown) | null = null;
  let leaving = false;

  export function ask(then: () => unknown) {
    if (!dirty) {
      then();
      return;
    }
    proceed = then;
    open = true;
  }

  async function discard() {
    open = false;
    leaving = true;
    try {
      await proceed?.();
    } finally {
      leaving = false;
      proceed = null;
    }
  }

  beforeNavigate((navigation) => {
    if (!dirty || leaving) {
      return;
    }
    navigation.cancel();
    const target = navigation.to?.url;
    if (!navigation.willUnload && target) {
      ask(() => goto(target));
    }
  });
</script>

<Dialog bind:open title={$content.title}>
  <p class="text-sm text-muted">{$content.body}</p>
  {#snippet actions()}
    <Button onclick={() => (open = false)}>{$content.keepEditing}</Button>
    <Button variant="danger" onclick={discard}>{$content.discard}</Button>
  {/snippet}
</Dialog>
