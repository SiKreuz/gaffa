<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import Input from "@gaffa/ui/Input.svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";
  import { assert } from "vitest";

  import { posted } from "#lib/testing/dom.js";

  import ListEditor from "./ListEditor.svelte";

  type Row = { name: string };

  const { Story } = defineMeta({ title: "Components/ListEditor" });

  const de = getIntlayer("ListEditor", "de");
  const addLabel = faker.lorem.words(2);
  const emptyText = faker.lorem.sentence();
  const rowLabel = faker.lorem.word();
  const typed = faker.lorem.word();
  const otherAddLabel = faker.lorem.words(3);
  const otherBlank = faker.lorem.word();
  const copyLabel = faker.lorem.words(2);
  const original: Row = { name: faker.lorem.word() };
  const overwritten: Row = { name: faker.lorem.word() };
  const [first, second, third] = faker.helpers
    .uniqueArray(faker.lorem.word, 3)
    .map((name) => ({ name }));
</script>

{#snippet template(args: { initial: Row[]; emptyText?: string; reorderable?: boolean })}
  <ListEditor name="rows" blank={() => ({ name: "" })} {addLabel} {...args}>
    {#snippet row(item: Row)}
      <Input bind:value={item.name} aria-label={rowLabel} />
    {/snippet}
  </ListEditor>
{/snippet}

<Story
  name="Empty"
  args={{ initial: [], emptyText }}
  {template}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByText(emptyText)).toBeVisible();
    await expect(posted(canvasElement, "rows")).toEqual([]);
    await userEvent.click(canvas.getByRole("button", { name: addLabel }));
    await userEvent.type(canvas.getByRole("textbox", { name: rowLabel }), typed);
    await expect(posted(canvasElement, "rows")).toEqual([{ name: typed }]);
  }}
/>

<Story
  name="SecondAddButton"
  asChild
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: otherAddLabel }));
    await expect(posted(canvasElement, "rows")).toEqual([{ name: otherBlank }]);
  }}
>
  <ListEditor
    name="rows"
    initial={[]}
    blank={() => ({ name: "" })}
    {addLabel}
    alsoAdd={{ label: otherAddLabel, blank: () => ({ name: otherBlank }) }}
  >
    {#snippet row(item: Row)}
      <Input bind:value={item.name} aria-label={rowLabel} />
    {/snippet}
  </ListEditor>
</Story>

<Story
  name="Filled"
  args={{ initial: [first, second, third] }}
  {template}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const [firstUp] = canvas.getAllByRole("button", { name: de.moveUp });
    await expect(firstUp).toBeDisabled();
    const [moveDown] = canvas.getAllByRole("button", { name: de.moveDown });
    if (moveDown) await userEvent.click(moveDown);
    await expect(posted(canvasElement, "rows")).toEqual([second, first, third]);
    const removes = canvas.getAllByRole("button", { name: de.remove });
    const last = removes.at(-1);
    if (last) await userEvent.click(last);
    await expect(posted(canvasElement, "rows")).toEqual([second, first]);
  }}
/>

<Story
  name="NotReorderable"
  args={{ initial: [first, second], reorderable: false }}
  {template}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: de.moveUp })).toBeNull();
    await expect(canvas.queryByRole("button", { name: de.moveDown })).toBeNull();
    await expect(canvas.getAllByRole("button", { name: de.remove })).toHaveLength(2);
  }}
/>

<Story
  name="RowSeesTheWholeList"
  asChild
  play={async ({ canvas, canvasElement, userEvent }) => {
    const [, copy] = canvas.getAllByRole("button", { name: copyLabel });
    assert(copy);
    await userEvent.click(copy);
    await expect(posted(canvasElement, "rows")).toEqual([original, original]);
  }}
>
  <ListEditor name="rows" initial={[original, overwritten]} blank={() => ({ name: "" })} {addLabel}>
    {#snippet row(item: Row, index: number, rows: Row[])}
      <button type="button" onclick={() => (item.name = rows[index - 1]?.name ?? item.name)}>
        {copyLabel}
      </button>
    {/snippet}
  </ListEditor>
</Story>
