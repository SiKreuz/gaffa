<script module lang="ts">
  import { Check } from "@lucide/svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Message from "./Message.svelte";

  const { Story } = defineMeta({ title: "UI/Message" });
</script>

<Story
  name="Danger"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("Bitte die Eingaben prüfen");
  }}
>
  <Message tone="danger">Bitte die Eingaben prüfen</Message>
</Story>

<Story
  name="Success"
  asChild
  play={async ({ canvas }) => {
    const status = canvas.getByRole("status");
    await expect(status).toHaveTextContent("Gespeichert");
    await expect(status.querySelector("svg")?.getBoundingClientRect().width).toBe(16);
  }}
>
  <Message tone="success"><Check />Gespeichert</Message>
</Story>

<Story
  name="InsideALiveRegion"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getAllByRole("status")).toHaveLength(1);
    await expect(canvas.queryByRole("alert")).toBeNull();
  }}
>
  <span role="status">
    <Message tone="danger" live={false}>Senden fehlgeschlagen</Message>
  </span>
</Story>
