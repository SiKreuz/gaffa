<script lang="ts">
  import Field from "@gaffa/ui/Field.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { storedAddress } from "#lib/address/address.js";
  import type { AddressSearch } from "#lib/address/addressSearch.js";
  import AddressPicker from "#lib/address/components/AddressPicker.svelte";
  import type { Settings } from "#lib/settings/settings.types.js";

  let {
    home,
    error,
    search,
  }: {
    home: Pick<Settings, "homeAddress" | "homeLat" | "homeLon">;
    error?: string;
    search?: AddressSearch;
  } = $props();

  const content = useIntlayer("HomeAddressField");
  const names = { line: "homeAddress", lat: "homeLat", lon: "homeLon" };
  const address = $derived(
    storedAddress({
      street: home.homeAddress,
      postalCode: "",
      city: "",
      lat: home.homeLat,
      lon: home.homeLon,
    }),
  );
</script>

<Field label={$content.homeAddress} hint={$content.homeAddressHint} {error}>
  <AddressPicker value={address} {names} {search} />
</Field>
