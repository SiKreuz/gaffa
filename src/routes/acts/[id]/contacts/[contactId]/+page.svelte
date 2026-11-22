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
  back={{ href: resolve("/acts/[id]", { id: data.act.id }), label: data.act.name }}
  errors={form?.errors}
/>
