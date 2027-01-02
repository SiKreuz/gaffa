<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { Check, X } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { enhance } from "#lib/enhance.js";

  let { open, errors }: { open: number; errors: Record<string, string> } = $props();

  const content = useIntlayer("AnswerAllBar");
</script>

<form
  method="POST"
  action="?/rsvpAll"
  {@attach enhance()}
  class="flex flex-wrap items-center gap-3 rounded-2xl bg-accent-soft px-4 py-3"
>
  <p class="mr-auto flex min-w-0 flex-col text-sm">
    <span class="font-semibold">{$content.openCount({ count: open })}</span>
    <span class="text-muted">{$content.keepsAnswers}</span>
  </p>
  <div class="flex flex-1 flex-wrap gap-2 sm:flex-none">
    <Button type="submit" name="answer" value="yes" size="md" class="flex-1">
      <Check />
      {$content.yesToAll}
    </Button>
    <Button type="submit" name="answer" value="no" size="md" class="flex-1">
      <X />
      {$content.noToAll}
    </Button>
  </div>
  {#if errors._}
    <Message tone="danger">{errors._}</Message>
  {/if}
</form>
