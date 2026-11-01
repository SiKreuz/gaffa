<script lang="ts">
  import { resolve } from "$app/paths";

  import ChecklistTemplateEditor from "#lib/checklist/components/ChecklistTemplateEditor.svelte";
  import { sectionErrors } from "#lib/forms.js";

  let { data, form } = $props();
</script>

<svelte:head>
  <title>Checklisten-Vorlage · GigOrga</title>
</svelte:head>

<div class="mx-auto flex max-w-4xl flex-col gap-6">
  <nav aria-label="Brotkrumen" class="text-sm text-muted">
    <ol class="flex items-center gap-2">
      <li><a href={resolve("/settings")} class="hover:text-text">Einstellungen</a></li>
      <li aria-hidden="true">/</li>
      <li aria-current="page" class="font-medium text-text">Checkliste</li>
    </ol>
  </nav>

  <header class="flex flex-col gap-1">
    <h1 class="text-2xl font-semibold tracking-tight">Checklisten-Vorlage</h1>
    <p class="text-sm text-muted">
      Jeder neue Gig bekommt diese Aufgaben. Termine zählen vom Gig-Datum aus und wandern mit, wenn
      sich der Gig verschiebt. Bestehende Gigs bleiben, wie sie sind.
    </p>
  </header>

  <section class="card p-5 sm:p-6" aria-label="Aufgaben der Vorlage">
    <ChecklistTemplateEditor items={data.template} errors={sectionErrors(form, "checklist")} />
  </section>
</div>
