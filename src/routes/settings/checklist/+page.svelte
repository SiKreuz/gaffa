<script lang="ts">
  import { resolve } from "$app/paths";
  import Breadcrumbs from "@gigorga/ui/Breadcrumbs.svelte";
  import Card from "@gigorga/ui/Card.svelte";
  import PageTitle from "@gigorga/ui/PageTitle.svelte";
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
  <Breadcrumbs
    label={$content.breadcrumbs}
    items={[{ label: $content.settings, href: resolve("/settings") }]}
    current={$content.checklist}
  />

  <header class="flex flex-col gap-1">
    <PageTitle>{$content.title}</PageTitle>
    <p class="text-sm text-muted">{$content.intro}</p>
  </header>

  <Card as="section" padding="lg" aria-label={$content.templateTasks}>
    <ChecklistTemplateEditor items={data.template} errors={sectionErrors(form, "checklist")} />
  </Card>
</div>
