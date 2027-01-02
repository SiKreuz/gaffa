<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, fn, waitFor } from "storybook/test";

  import { buildPerson } from "#lib/testing/financeFixtures.js";
  import { holdActions, setActionResult } from "#lib/testing/forms.js";

  import SettlementAdjustments from "./SettlementAdjustments.svelte";

  const de = getIntlayer("SettlementAdjustments", "de");
  const en = getIntlayer("SettlementAdjustments", "en");
  const deShare = getIntlayer("EngineerShareForm", "de");
  const enShare = getIntlayer("EngineerShareForm", "en");
  const { errors: messages } = getIntlayer("messages", "de");
  const refusal = messages.booksLocked;
  const refuse = {
    type: "failure" as const,
    status: 400,
    data: { errors: { engineerShare: refusal } },
  };
  const engineer = buildPerson();
  const second = buildPerson();
  const planned = {
    income: 800,
    travel: 142,
    support: null,
    rent: null,
    people: 4,
    at: new Date("2026-11-15T03:00:00Z"),
  };

  const { Story } = defineMeta({
    title: "Finance/SettlementAdjustments",
    component: SettlementAdjustments,
    args: { planned: null, engineers: [], errors: {}, onsaved: fn() },
  });
</script>

<Story
  name="Refused"
  args={{ engineers: [{ ...engineer, share: null }], errors: { _: refusal } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(refusal)).toBeVisible();
  }}
/>

<Story
  name="Nothing"
  play={async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("form")).toHaveLength(0);
  }}
/>

<Story
  name="Both"
  args={{ planned, engineers: [{ ...engineer, share: 120 }] }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: String(deShare.label({ name: engineer.name })) }),
    ).toHaveValue("120");
    await expect(
      canvas.getByText(new RegExp(String(de.frozenAt({ date: "15.11.2026" })), "u")),
    ).toBeVisible();
    await expect(canvas.getByText(new RegExp(String(de.followsGig), "u"))).toBeVisible();
  }}
/>

<Story
  name="RefusedForOneOfTwo"
  args={{
    engineers: [
      { ...engineer, share: null },
      { ...second, share: 80 },
    ],
    errors: { engineerShare: refusal },
  }}
  beforeEach={() => {
    setActionResult(refuse);
  }}
  play={async ({ args, canvas, userEvent }) => {
    const first = canvas.getByRole("textbox", {
      name: String(deShare.label({ name: engineer.name })),
    });
    const other = canvas.getByRole("textbox", {
      name: String(deShare.label({ name: second.name })),
    });
    await expect(other).toHaveValue("80");

    await userEvent.type(other, "{Enter}");

    await waitFor(() => expect(first).not.toHaveAccessibleDescription(refusal));
    await expect(other).toHaveAccessibleDescription(refusal);

    setActionResult();
    const saving = holdActions();
    await userEvent.type(first, "90{Enter}");
    await waitFor(() => expect(saving.sent).toHaveLength(1));
    await expect(first).not.toHaveAccessibleDescription(refusal);
    await expect(other).toHaveAccessibleDescription(refusal);

    saving.release();

    await waitFor(() => expect(args.onsaved).toHaveBeenCalledOnce());
    await expect(first).not.toHaveAccessibleDescription(refusal);
  }}
/>

<Story
  name="RefusalStaysWhenAnotherIsSaved"
  args={{
    engineers: [
      { ...engineer, share: null },
      { ...second, share: 80 },
    ],
  }}
  beforeEach={() => {
    setActionResult(refuse);
  }}
  play={async ({ args, canvas, userEvent }) => {
    const first = canvas.getByRole("textbox", {
      name: String(deShare.label({ name: engineer.name })),
    });
    const other = canvas.getByRole("textbox", {
      name: String(deShare.label({ name: second.name })),
    });

    await userEvent.type(first, "1.500{Enter}");
    await waitFor(() => expect(first).toHaveAccessibleDescription(new RegExp(refusal, "u")));
    await expect(other).not.toHaveAccessibleDescription(new RegExp(refusal, "u"));

    setActionResult();
    await userEvent.type(other, "{Enter}");
    await waitFor(() => expect(args.onsaved).toHaveBeenCalledOnce());
    await expect(first).toHaveValue("1.500");
    await expect(first).toHaveAccessibleDescription(new RegExp(refusal, "u"));

    await userEvent.clear(first);
    await userEvent.type(first, "1500{Enter}");
    await waitFor(() => expect(args.onsaved).toHaveBeenCalledTimes(2));
    await expect(first).not.toHaveAccessibleDescription(new RegExp(refusal, "u"));
  }}
/>

<Story
  name="English"
  args={{ planned, engineers: [{ ...engineer, share: null }] }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(new RegExp(String(en.followsGig), "u"))).toBeVisible();
    await expect(
      canvas.getByRole("textbox", { name: String(enShare.label({ name: engineer.name })) }),
    ).toHaveValue("");
  }}
/>
