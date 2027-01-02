<script module lang="ts">
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import ComparisonTable from "./ComparisonTable.svelte";

  const de = getIntlayer("ComparisonTable", "de");
  const en = getIntlayer("ComparisonTable", "en");
  const comparison = {
    lines: [
      { key: "fee" as const, expected: 800, actual: 750, difference: -50 },
      { key: "merch" as const, expected: null, actual: 235, difference: 235 },
    ],
    result: { expected: 800, actual: 985, difference: 185 },
  };

  const { Story } = defineMeta({
    title: "Finance/ComparisonTable",
    component: ComparisonTable,
    args: { comparison },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    const row = (name: string) => canvas.getByRole("row", { name: new RegExp(`^${name}`, "u") });
    await expect(canvas.getByRole("table", { name: de.caption })).toBeVisible();
    await expect(row(de.categories.fee)).toHaveTextContent(/800,00.*750,00.*-50,00/u);
    await expect(row(de.categories.merch)).toHaveTextContent(/–.*235,00.*\+235,00/u);
    await expect(row(de.result)).toHaveTextContent(/800,00.*985,00.*\+185,00/u);
  }}
/>

<Story
  name="On a phone"
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvasElement }) => {
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("columnheader", { name: en.expected })).toBeVisible();
  }}
/>
