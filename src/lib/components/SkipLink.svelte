<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("SkipLink");
</script>

<a
  href="#main"
  class="sr-only rounded-lg bg-surface text-sm font-semibold text-text shadow-lg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5"
>
  {$content.skip}
</a>
