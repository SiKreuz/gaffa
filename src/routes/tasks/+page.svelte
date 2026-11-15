<script lang="ts">
  import Message from "@gigorga/ui/Message.svelte";
  import PageTitle from "@gigorga/ui/PageTitle.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import TaskBoard from "#lib/checklist/components/TaskBoard.svelte";
  import { todayIso } from "#lib/format.js";

  let { data, form } = $props();

  const content = useIntlayer("TasksPage");
</script>

<svelte:head>
  <title>{$content.title} · GigOrga</title>
</svelte:head>

<div class="flex flex-col gap-6">
  <div class="flex flex-col gap-0.5">
    <PageTitle>{$content.title}</PageTitle>
    <p class="text-sm text-muted">{$content.subtitle}</p>
  </div>
  {#if form?.errors?._}
    <Message tone="danger">{form.errors._}</Message>
  {/if}
  <TaskBoard tasks={data.tasks} grouping={data.grouping} today={todayIso()} />
</div>
