<script module lang="ts">
  import Input from "@gigorga/ui/Input.svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";

  import ListEditor from "./ListEditor.svelte";

  type Row = { name: string };

  const { Story } = defineMeta({ title: "Components/ListEditor" });
</script>

{#snippet template(args: { initial: Row[]; emptyText?: string })}
  <ListEditor name="rows" blank={() => ({ name: "" })} addLabel="Zeile hinzufügen" {...args}>
    {#snippet row(item: Row)}
      <Input bind:value={item.name} aria-label="Name" />
    {/snippet}
  </ListEditor>
{/snippet}

<Story
  name="Empty"
  args={{ initial: [], emptyText: "Noch nichts eingetragen." }}
  {template}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByText("Noch nichts eingetragen.")).toBeVisible();
    await expect(posted(canvasElement, "rows")).toEqual([]);
    await userEvent.click(canvas.getByRole("button", { name: "Zeile hinzufügen" }));
    await userEvent.type(canvas.getByRole("textbox", { name: "Name" }), "Soundcheck");
    await expect(posted(canvasElement, "rows")).toEqual([{ name: "Soundcheck" }]);
  }}
/>

<Story
  name="Filled"
  args={{ initial: [{ name: "Erste" }, { name: "Zweite" }, { name: "Dritte" }] }}
  {template}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const [firstUp] = canvas.getAllByRole("button", { name: "Nach oben" });
    await expect(firstUp).toBeDisabled();
    const [moveDown] = canvas.getAllByRole("button", { name: "Nach unten" });
    if (moveDown) await userEvent.click(moveDown);
    await expect(posted(canvasElement, "rows")).toEqual([
      { name: "Zweite" },
      { name: "Erste" },
      { name: "Dritte" },
    ]);
    const removes = canvas.getAllByRole("button", { name: "Entfernen" });
    const last = removes.at(-1);
    if (last) await userEvent.click(last);
    await expect(posted(canvasElement, "rows")).toEqual([{ name: "Zweite" }, { name: "Erste" }]);
  }}
/>
