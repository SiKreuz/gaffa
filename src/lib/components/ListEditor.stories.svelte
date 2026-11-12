<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import Input from "@gigorga/ui/Input.svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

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
  const [first, second, third] = faker.helpers
    .uniqueArray(faker.lorem.word, 3)
    .map((name) => ({ name }));
</script>

{#snippet template(args: { initial: Row[]; emptyText?: string })}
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
