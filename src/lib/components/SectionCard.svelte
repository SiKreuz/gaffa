<script lang="ts">
  import Card from "@gigorga/ui/Card.svelte";
  import CardBody from "@gigorga/ui/CardBody.svelte";
  import CardHeader from "@gigorga/ui/CardHeader.svelte";
  import type { Component, Snippet } from "svelte";

  let {
    id,
    title,
    icon: Icon,
    description,
    children,
    actions,
  }: {
    id: string;
    title: string;
    icon: Component<{ class?: string }>;
    description?: string;
    children: Snippet;
    actions?: Snippet;
  } = $props();
</script>

<Card as="section" {id}>
  <CardHeader {title} icon={Icon} {description} {actions} />
  <CardBody>
    {@render children()}
  </CardBody>
</Card>
