<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import ColumnList from "./ColumnList.svelte";
  import ColumnListHeader from "./ColumnListHeader.svelte";
  import ColumnListRow from "./ColumnListRow.svelte";
  import { overflowing } from "./overflow.js";

  const { Story } = defineMeta({ title: "UI/ColumnList" });

  const label = faker.lorem.words(2);
  const heads = ["Datum", "Titel", "Betrag"];
  const rows = [
    { date: "4.12.", title: faker.lorem.words(3), amount: "8,90 €" },
    { date: "14.11.", title: faker.lorem.words(30), amount: "999.999,99 €" },
    { date: "1.1.", title: faker.lorem.words(2), amount: "0 €" },
  ];

  function cells(canvasElement: HTMLElement, column: number) {
    return [...canvasElement.querySelectorAll("[data-slot=column-list-row]")].map(
      (row) => row.children[column]?.getBoundingClientRect() ?? new DOMRect(),
    );
  }
</script>

{#snippet list()}
  <ColumnList {label} columns={["fit", "fill", "fit"]}>
    {#snippet header()}
      <ColumnListHeader>
        {#each heads as head (head)}<span>{head}</span>{/each}
      </ColumnListHeader>
    {/snippet}
    {#each rows as row (row.title)}
      <ColumnListRow as="li" class="flex gap-3 py-2">
        <span class="tabular-nums">{row.date}</span>
        <span class="min-w-0 flex-1 truncate">{row.title}</span>
        <span class="text-right tabular-nums">{row.amount}</span>
      </ColumnListRow>
    {/each}
  </ColumnList>
{/snippet}

<Story
  name="ColumnsFitTheirContent"
  asChild
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("list", { name: label })).toBeVisible();
    const dates = cells(canvasElement, 0);
    const amounts = cells(canvasElement, 2);
    const widest = Math.max(...amounts.map((cell) => cell.width));
    await expect(new Set(dates.map((cell) => Math.round(cell.left))).size).toBe(1);
    await expect(new Set(amounts.map((cell) => Math.round(cell.right))).size).toBe(1);
    const amountText = canvas.getByText("999.999,99 €");
    await expect(Math.round(widest)).toBe(Math.round(amountText.scrollWidth));
    const titles = cells(canvasElement, 1);
    await expect(titles[1]?.height).toBeLessThan(30);
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
>
  {@render list()}
</Story>

<Story
  name="StacksOnAPhone"
  asChild
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByText(heads[1] ?? "")).not.toBeVisible();
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
>
  {@render list()}
</Story>

<Story
  name="HeaderSticksBelowAnOffset"
  asChild
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvasElement }) => {
    const header = canvasElement.querySelector("[data-slot=column-list-header]");
    await expect(header).not.toBeNull();
    const style = getComputedStyle(header ?? canvasElement);
    await expect(style.position).toBe("sticky");
    await expect(style.top).toBe("48px");
  }}
>
  <div style:--column-list-top="48px">
    {@render list()}
  </div>
</Story>
