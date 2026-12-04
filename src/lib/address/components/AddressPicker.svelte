<script lang="ts">
  import { resolve } from "$app/paths";
  import Combobox from "@gaffa/ui/Combobox.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import MetaItem from "@gaffa/ui/MetaItem.svelte";
  import MetaLine from "@gaffa/ui/MetaLine.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { addressKey, addressOption, postedAddress, searchable } from "../address";
  import type { AddressValue, PickedAddress } from "../address.types";
  import { addressSearchAt } from "../addressSearch";
  import type { AddressSearch } from "../addressSearch";

  type Part = "line" | "street" | "postalCode" | "city" | "lat" | "lon";
  type Phase = "short" | "searching" | "found" | "unavailable";

  let {
    value = $bindable(null),
    names = {},
    label,
    search = addressSearchAt(resolve("/addresses")),
    onchange,
    class: className,
  }: {
    value?: AddressValue | null;
    names?: Partial<Record<Part, string>>;
    label?: string;
    search?: AddressSearch;
    onchange?: (value: AddressValue | null) => void;
    class?: string;
  } = $props();

  const content = useIntlayer("AddressPicker");
  const debounceMs = 250;
  const allParts: Part[] = ["line", "street", "postalCode", "city", "lat", "lon"];

  let results: PickedAddress[] = $state([]);
  let phase: Phase = $state("short");
  let timer: ReturnType<typeof setTimeout> | undefined;
  let latest = 0;

  const options = $derived(
    results.map((address) => ({ value: addressKey(address), ...addressOption(address) })),
  );
  const chosen = $derived(
    value ? { value: addressKey(value), ...addressOption(value) } : undefined,
  );
  const emptyText = $derived(
    {
      short: $content.short,
      searching: $content.searching,
      found: $content.empty,
      unavailable: $content.unavailable,
    }[phase],
  );
  const statusText = $derived(String($content.found({ count: results.length })));
  const credited = $derived(results.length > 0);
  const parts = $derived(postedAddress(value));
  const hidden = $derived(
    allParts.flatMap((part) => {
      const name = names[part];
      return name === undefined ? [] : [{ name, value: parts[part] }];
    }),
  );

  async function find(query: string, ticket: number) {
    const found = await search(query);
    if (ticket !== latest) {
      return;
    }
    if (found === "unavailable") {
      results = [];
      phase = "unavailable";
      return;
    }
    results = found;
    phase = "found";
  }

  function onsearch(query: string) {
    clearTimeout(timer);
    latest += 1;
    results = [];
    if (!searchable(query)) {
      phase = "short";
      return;
    }
    phase = "searching";
    const ticket = latest;
    timer = setTimeout(() => find(query.trim(), ticket), debounceMs);
  }

  function pick(key: string | null) {
    value = key === null ? null : (results.find((address) => addressKey(address) === key) ?? null);
    onchange?.(value);
  }

  $effect(() => () => clearTimeout(timer));
</script>

<Combobox
  {options}
  {chosen}
  bind:value={() => chosen?.value ?? null, pick}
  {label}
  placeholder={$content.placeholder}
  searchLabel={$content.search}
  {emptyText}
  {statusText}
  title={$content.title}
  closeLabel={$content.close}
  clearLabel={$content.clear}
  {onsearch}
  footer={credited ? credit : undefined}
  class={className}
/>
{#snippet credit()}
  <MetaLine>
    <MetaItem>
      {$content.poweredBy}
      <Link href="https://www.geoapify.com/" external muted>{$content.geoapify}</Link>
    </MetaItem>
    <MetaItem>
      <Link href="https://www.openstreetmap.org/copyright" external muted>{$content.osm}</Link>
    </MetaItem>
  </MetaLine>
{/snippet}
{#each hidden as field (field.name)}
  <input type="hidden" name={field.name} value={field.value} />
{/each}
