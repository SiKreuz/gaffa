<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";

  import type { Comparison } from "../finance.types";
  import { amountTone } from "../tone";

  let { comparison, toned = true }: { comparison: Comparison; toned?: boolean } = $props();

  const content = useIntlayer("ComparisonTable");
  const format = useFormat();
</script>

<table class="w-full text-sm tabular-nums">
  <caption class="sr-only">{$content.caption}</caption>
  <thead class="text-xs text-muted max-sm:hidden">
    <tr>
      <th scope="col" class="py-1.5 pr-3 text-left font-medium">{$content.position}</th>
      <th scope="col" class="py-1.5 pl-3 text-right font-medium">{$content.expected}</th>
      <th scope="col" class="py-1.5 pl-3 text-right font-medium">{$content.actual}</th>
      <th scope="col" class="py-1.5 pl-3 text-right font-medium">{$content.difference}</th>
    </tr>
  </thead>
  <tbody>
    {#each comparison.lines as line (line.key)}
      <tr
        class="border-t border-border max-sm:grid max-sm:grid-cols-[minmax(0,1fr)_auto] max-sm:gap-x-3 max-sm:py-1.5"
      >
        <th scope="row" class="py-1.5 pr-3 text-left font-normal max-sm:p-0">
          {$content.categories[line.key]}
        </th>
        <td
          class="py-1.5 pl-3 text-right text-muted max-sm:row-start-2 max-sm:p-0 max-sm:text-left max-sm:text-xs max-sm:font-normal max-sm:text-muted max-sm:before:mr-1 max-sm:before:content-[attr(data-label)]"
          data-label={$content.expected.value}
        >
          {format.amount(line.expected)}
        </td>
        <td class="py-1.5 pl-3 text-right max-sm:col-start-2 max-sm:row-start-1 max-sm:p-0">
          {format.amount(line.actual)}
        </td>
        <td
          class="py-1.5 pl-3 text-right text-muted max-sm:col-start-2 max-sm:row-start-2 max-sm:p-0 max-sm:text-xs"
        >
          {format.signedAmount(line.difference)}
        </td>
      </tr>
    {/each}
  </tbody>
  <tfoot>
    <tr
      class="border-t-2 border-border font-semibold max-sm:grid max-sm:grid-cols-[minmax(0,1fr)_auto] max-sm:gap-x-3 max-sm:py-1.5"
    >
      <th scope="row" class="py-1.5 pr-3 text-left max-sm:p-0">{$content.result}</th>
      <td
        class="py-1.5 pl-3 text-right max-sm:row-start-2 max-sm:p-0 max-sm:text-left max-sm:text-xs max-sm:font-normal max-sm:text-muted max-sm:before:mr-1 max-sm:before:content-[attr(data-label)]"
        data-label={$content.expected.value}
      >
        {format.amount(comparison.result.expected)}
      </td>
      <td
        class={[
          "py-1.5 pl-3 text-right max-sm:col-start-2 max-sm:row-start-1 max-sm:p-0",
          toned && amountTone(comparison.result.actual),
        ]}
      >
        {format.amount(comparison.result.actual)}
      </td>
      <td
        class={[
          "py-1.5 pl-3 text-right max-sm:col-start-2 max-sm:row-start-2 max-sm:p-0 max-sm:text-xs",
          toned && amountTone(comparison.result.difference),
        ]}
      >
        {format.signedAmount(comparison.result.difference)}
      </td>
    </tr>
  </tfoot>
</table>
