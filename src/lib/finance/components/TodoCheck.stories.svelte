<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, fn, waitFor } from "storybook/test";

  import { holdActions, setActionResult } from "#lib/testing/forms.js";
  import { fakeId } from "#lib/testing/ids.js";

  import TodoCheck from "./TodoCheck.svelte";

  const de = getIntlayer("TodoGroup", "de");
  const en = getIntlayer("TodoGroup", "en");

  const entryId = fakeId("ledgerEntry");
  const invoiceId = fakeId("invoice");
  const label = String(de.tick({ check: de.checks.filed, entry: "Sprit" }));
  const announced = (on: boolean) => (on ? "on" : "off");
  const invoiceTodo = getIntlayer("InvoiceTodo", "de");
  const paidOutLabel = String(
    invoiceTodo.tickSettled({
      check: invoiceTodo.checks.settled,
      label: invoiceTodo.paidOut,
      invoice: String(invoiceTodo.title({ name: "Lena" })),
    }),
  );

  function submitted(root: HTMLElement): FormData[] {
    const forms: FormData[] = [];
    root.addEventListener("submit", (event) => {
      if (event.target instanceof HTMLFormElement) {
        forms.push(new FormData(event.target, event.submitter));
      }
    });
    return forms;
  }

  const { Story } = defineMeta({
    title: "Finance/TodoCheck",
    component: TodoCheck,
    args: {
      item: { kind: "entry", id: entryId },
      check: "filed",
      checked: false,
      label,
      announced,
      onresult: fn(),
    },
  });
</script>

<Story
  name="Ticks"
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    const forms = submitted(canvasElement);
    const box = canvas.getByRole("checkbox", { name: label });

    await userEvent.click(box);

    await expect(box).toBeChecked();
    await expect(forms[0]?.get("check")).toBe("filed");
    await expect(forms[0]?.get("on")).toBe("1");
    await expect(JSON.parse(String(forms[0]?.get("items")))).toStrictEqual([
      { kind: "entry", id: entryId },
    ]);
    await waitFor(() => expect(args.onresult).toHaveBeenCalledWith("on"));
  }}
/>

<Story
  name="Unticks"
  args={{ checked: true }}
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    const forms = submitted(canvasElement);

    await userEvent.click(canvas.getByRole("checkbox", { name: label }));

    await expect(forms[0]?.get("on")).toBeNull();
    await waitFor(() => expect(args.onresult).toHaveBeenCalledWith("off"));
  }}
/>

<Story
  name="Captioned"
  args={{
    item: { kind: "invoice", id: invoiceId },
    check: "settled",
    caption: String(invoiceTodo.paidOut),
    label: paidOutLabel,
  }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const forms = submitted(canvasElement);
    await expect(canvas.getByText(invoiceTodo.paidOut)).toBeVisible();

    await userEvent.click(canvas.getByRole("checkbox", { name: paidOutLabel }));

    await expect(JSON.parse(String(forms[0]?.get("items")))).toStrictEqual([
      { kind: "invoice", id: invoiceId },
    ]);
  }}
/>

<Story
  name="FailedFallsBack"
  beforeEach={() => {
    setActionResult({ type: "failure", status: 400 });
  }}
  play={async ({ args, canvas, userEvent }) => {
    const box = canvas.getByRole("checkbox", { name: label });

    await userEvent.click(box);

    await waitFor(() => expect(box).not.toBeChecked());
    await expect(args.onresult).toHaveBeenCalledWith("");
  }}
/>

<Story
  name="TwoFailedTicksShowTheStoredState"
  beforeEach={() => {
    setActionResult({ type: "error", error: { status: 500, message: "" } });
  }}
  play={async ({ canvas, userEvent }) => {
    const { sent, release } = holdActions();
    const box = canvas.getByRole("checkbox", { name: label });
    await userEvent.click(box);
    await userEvent.click(box);
    await expect(sent).toHaveLength(2);
    await userEvent.click(box);
    release();
    await waitFor(() => expect(box).not.toBeChecked());
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ label: String(en.tick({ check: en.checks.filed, entry: "Fuel" })) }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("checkbox", {
        name: String(en.tick({ check: en.checks.filed, entry: "Fuel" })),
      }),
    ).not.toBeChecked();
  }}
/>
