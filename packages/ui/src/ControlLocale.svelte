<script lang="ts">
  import type { Snippet } from "svelte";

  import { setControlLocale } from "./controlLocale.js";
  import type { ControlLabels } from "./controlLocale.js";

  let { tag, labels, children }: { tag: string; labels: ControlLabels; children: Snippet } =
    $props();

  setControlLocale({
    get tag() {
      return tag;
    },
    get labels() {
      return labels;
    },
  });
</script>

{@render children()}
