<script lang="ts">
  import Card from "@gaffa/ui/Card.svelte";
  import Fact from "@gaffa/ui/Fact.svelte";
  import { useIntlayer } from "svelte-intlayer";

  let { notes }: { notes: string } = $props();

  const content = useIntlayer("GigNote");
</script>

{#if notes}
  <Card padding="md">
    <dl>
      <Fact label={$content.notes}>{notes}</Fact>
    </dl>
  </Card>
{/if}
