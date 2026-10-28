<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import { buildGigDeal, buildPresaleLink } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import DealSection from "./DealSection.svelte";

  const link = buildPresaleLink({ label: "Eventim" });
  const filled = buildGigDeal({
    dealType: "fixedFee",
    fee: 800,
    ticketPresale: 15,
    deposit: 200,
    presaleLinks: [link],
    dealNotes: "Merch ohne Provision",
  });

  const { Story } = defineMeta({
    title: "Deal/DealSection",
    component: DealSection,
    args: { deal: buildGigDeal(), capacity: null, travel: 120, people: 4, errors: {} },
  });
</script>

<Story
  name="Empty"
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Gage noch offen")).toBeVisible();
  }}
/>

<Story
  name="Filled"
  args={{ deal: filled }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(/^680\s€$/)).toBeVisible();
    await expect(canvas.getByText(/170\s€ p\. P\. \(4\)/)).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Eventim" })).toHaveAttribute("href", link.url);
    await expect(canvas.getByText("Merch ohne Provision")).toBeVisible();
  }}
/>

<Story
  name="DecimalComma"
  args={{ editing: true }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: "Gage (€)" }), "1250,5");
    await expect(canvas.getByRole("textbox", { name: "Gage (€)" })).toHaveValue("1250,5");
    await expect(canvas.getByText(/^1\.250,5\s€$/)).toBeVisible();
    await expect(canvas.getByText(/^1\.130,5\s€$/)).toBeVisible();
    await expect(canvas.getByText(/^282,63\s€$/)).toBeVisible();
  }}
/>

<Story
  name="DoorDeal"
  args={{ editing: true }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Deal" }), "doorDeal");
    await expect(canvas.queryByRole("textbox", { name: "Gage (€)" })).toBeNull();
    await userEvent.type(canvas.getByRole("textbox", { name: "Anteil Tür (%)" }), "70");
    await userEvent.type(canvas.getByRole("textbox", { name: "Ticket VVK (€)" }), "12,5");
    await userEvent.type(canvas.getByRole("textbox", { name: "Erwartete Besucher" }), "100");
    await expect(canvas.getByText(/^1\.250\s€$/)).toBeVisible();
    await expect(canvas.getByText(/^875\s€$/)).toBeVisible();
  }}
/>

<Story
  name="PresaleLinks"
  args={{ deal: filled, editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Link hinzufügen" }));
    const urls = canvas.getAllByRole("textbox", { name: "URL" });
    const added = urls.at(-1);
    if (added) await userEvent.type(added, "https://tickets.example.org");
    await expect(posted(canvasElement, "presaleLinks")).toMatchObject([
      { label: "Eventim", url: link.url },
      { label: "", url: "https://tickets.example.org" },
    ]);
  }}
/>

<Story
  name="Viewer"
  args={{ deal: filled }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: /bearbeiten$/ })).toBeNull();
  }}
/>
