<script lang="ts">
  import Card from "@gaffa/ui/Card.svelte";
  import CardBody from "@gaffa/ui/CardBody.svelte";
  import CardHeader from "@gaffa/ui/CardHeader.svelte";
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

<Card as="section" {id} class="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
  <CardHeader
    {title}
    icon={Icon}
    {description}
    {actions}
    class="lg:flex-col lg:content-start lg:items-start lg:border-r lg:border-b-0"
  />
  <CardBody>
    {@render children()}
  </CardBody>
</Card>
