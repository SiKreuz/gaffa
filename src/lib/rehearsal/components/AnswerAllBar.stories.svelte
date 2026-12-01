<script module lang="ts">
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { asRole } from "#lib/testing/roles.js";

  import AnswerAllBar from "./AnswerAllBar.svelte";

  const de = getIntlayer("AnswerAllBar", "de");
  const en = getIntlayer("AnswerAllBar", "en");

  const { Story } = defineMeta({
    title: "Rehearsal/AnswerAllBar",
    component: AnswerAllBar,
    args: { open: 3, errors: {} },
  });
</script>

<Story
  name="Open"
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(de.openCount({ count: 3 }))).toBeVisible();
    await expect(canvas.getByText(de.keepsAnswers)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.yesToAll })).toHaveAttribute("value", "yes");
    await expect(canvas.getByRole("button", { name: de.noToAll })).toHaveAttribute("value", "no");
    await expect(canvasElement.querySelector("form")).toHaveAttribute("action", "?/rsvpAll");
  }}
/>

<Story
  name="One"
  args={{ open: 1 }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.openCount({ count: 1 }))).toBeVisible();
  }}
/>

<Story
  name="Failed"
  args={{ errors: { _: "Ungültige Antwort" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("Ungültige Antwort");
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: de.yesToAll })).toBeEnabled();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.yesToAll })).toBeVisible();
  }}
/>

<Story
  name="OnASmallPhone"
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("button", { name: de.noToAll })).toBeVisible();
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>
