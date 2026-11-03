<script module lang="ts">
  import Button from "@gigorga/ui/Button.svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import EmptyState from "./EmptyState.svelte";

  const { Story } = defineMeta({ title: "Components/EmptyState" });
</script>

<Story
  name="TitleOnly"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Noch keine Gigs" })).toBeVisible();
  }}
>
  <EmptyState title="Noch keine Gigs" />
</Story>

<Story
  name="WithAction"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Leg den ersten Gig an.")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Neuer Gig" })).toBeVisible();
  }}
>
  <EmptyState title="Noch keine Gigs" description="Leg den ersten Gig an.">
    <Button variant="primary">Neuer Gig</Button>
  </EmptyState>
</Story>
