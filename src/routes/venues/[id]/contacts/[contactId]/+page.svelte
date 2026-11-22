<script lang="ts">
  import { resolve } from "$app/paths";

  import ContactEdit from "#lib/contact/components/ContactEdit.svelte";

  let { data, form } = $props();
</script>

<svelte:head>
  <title>{data.contact.name} · Gaffa</title>
</svelte:head>

<ContactEdit
  contact={data.contact}
  back={{ href: resolve("/venues/[id]", { id: data.venue.id }), label: data.venue.name }}
  errors={form?.errors}
/>
