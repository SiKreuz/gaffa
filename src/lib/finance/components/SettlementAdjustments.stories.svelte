<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import SettlementAdjustments from "./SettlementAdjustments.svelte";

  const de = getIntlayer("SettlementAdjustments", "de");
  const en = getIntlayer("SettlementAdjustments", "en");
  const deShare = getIntlayer("EngineerShareForm", "de");
  const enShare = getIntlayer("EngineerShareForm", "en");
  const { errors: messages } = getIntlayer("messages", "de");
  const refusal = messages.booksLocked;
  const engineer = faker.person.fullName();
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
    args: { planned: null, engineer: null, share: null, errors: {}, onsaved: fn() },
  });
</script>

<Story
  name="Refused"
  args={{ engineer, errors: { _: refusal } }}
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
  args={{ planned, engineer, share: 120 }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: String(deShare.label({ name: engineer })) }),
    ).toHaveValue("120");
    await expect(
      canvas.getByText(new RegExp(String(de.frozenAt({ date: "15.11.2026" })), "u")),
    ).toBeVisible();
    await expect(canvas.getByText(new RegExp(String(de.followsGig), "u"))).toBeVisible();
  }}
/>

<Story
  name="English"
  args={{ planned, engineer }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(new RegExp(String(en.followsGig), "u"))).toBeVisible();
    await expect(
      canvas.getByRole("textbox", { name: String(enShare.label({ name: engineer })) }),
    ).toHaveValue("");
  }}
/>
