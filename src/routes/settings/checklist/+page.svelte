<script lang="ts">
  import { resolve } from "$app/paths";
  import { useIntlayer } from "svelte-intlayer";

  import ChecklistTemplateEditor from "#lib/checklist/components/ChecklistTemplateEditor.svelte";
  import { sectionErrors } from "#lib/forms.js";

  let { data, form } = $props();

  const content = useIntlayer("SettingsChecklistPage");
</script>

<svelte:head>
  <title>{$content.pageTitle}</title>
</svelte:head>

<div class="mx-auto flex max-w-4xl flex-col gap-6">
  <nav aria-label={$content.breadcrumbs} class="text-sm text-muted">
    <ol class="flex items-center gap-2">
      <li><a href={resolve("/settings")} class="hover:text-text">{$content.settings}</a></li>
      <li aria-hidden="true">/</li>
      <li aria-current="page" class="font-medium text-text">{$content.checklist}</li>
    </ol>
  </nav>

  <header class="flex flex-col gap-1">
    <h1 class="text-2xl font-semibold tracking-tight">{$content.title}</h1>
    <p class="text-sm text-muted">{$content.intro}</p>
  </header>

  <section class="card p-5 sm:p-6" aria-label={$content.templateTasks}>
    <ChecklistTemplateEditor items={data.template} errors={sectionErrors(form, "checklist")} />
  </section>
</div>
