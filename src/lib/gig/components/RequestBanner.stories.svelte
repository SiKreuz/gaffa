<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import { formatter } from "#lib/format.js";
  import { asRole } from "#lib/testing/roles.js";

  import RequestBanner from "./RequestBanner.svelte";

  const de = getIntlayer("RequestBanner", "de");
  const en = getIntlayer("RequestBanner", "en");

  const { Story } = defineMeta({
    title: "Gig/RequestBanner",
    component: RequestBanner,
    args: { request: { kind: "overdue", answerBy: "2026-11-10" }, onmove: fn() },
  });
</script>

<Story
  name="Overdue"
  play={async ({ args, canvas, userEvent }) => {
    await expect(
      canvas.getByText(de.overdue({ date: formatter("de").date("2026-11-10") })),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: de.moveDate }));
    await expect(args.onmove).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="Overdue, viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: de.moveDate })).toBeNull();
  }}
/>

<Story
  name="Undecided"
  args={{ request: { kind: "undecided" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(de.undecided)).toBeVisible();
    const decline = canvas.getByRole("button", { name: de.fileAsDeclined });
    await expect(decline.closest("form")).toHaveAttribute("action", "?/decline");
    await expect(canvasElement.querySelector("textarea")).toBeNull();
  }}
/>

<Story
  name="Undecided, viewer"
  args={{ request: { kind: "undecided" } }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.undecided)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.fileAsDeclined })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ request: { kind: "undecided" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.fileAsDeclined })).toBeVisible();
  }}
/>
