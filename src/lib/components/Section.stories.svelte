<script module lang="ts">
  import Input from "@gigorga/ui/Input.svelte";
  import { Clock } from "@lucide/svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { asRole } from "#lib/testing/roles.js";

  import Section from "./Section.svelte";

  const { Story } = defineMeta({ title: "Components/Section" });

  const en = getIntlayer("Section", "en");
</script>

{#snippet template(args: { action?: string; collapsible?: boolean })}
  <Section id="timetable" title="Zeitplan" icon={Clock} {...args}>
    {#snippet meta()}
      <span>2 fest</span>
    {/snippet}
    {#snippet summary()}
      <p>Get-in 16:00</p>
    {/snippet}
    {#snippet form()}
      <label class="flex flex-col gap-1.5 text-sm">
        Get-in
        <Input name="getin" value="16:00" />
      </label>
    {/snippet}
  </Section>
{/snippet}

<Story
  name="Summary"
  args={{ action: "?/timetable" }}
  {template}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Zeitplan" })).toBeVisible();
    await expect(canvas.getByText("Get-in 16:00")).toBeVisible();
    await expect(canvas.getByText("2 fest")).toBeVisible();
    await expect(canvas.queryByRole("textbox", { name: "Get-in" })).toBeNull();
  }}
/>

<Story
  name="EditAndCancel"
  args={{ action: "?/timetable" }}
  {template}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Zeitplan bearbeiten" }));
    await expect(canvas.getByRole("textbox", { name: "Get-in" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Abbrechen" }));
    await expect(canvas.getByText("Get-in 16:00")).toBeVisible();
  }}
/>

<Story
  name="EditAndSave"
  args={{ action: "?/timetable" }}
  {template}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Zeitplan bearbeiten" }));
    await userEvent.click(canvas.getByRole("button", { name: "Speichern" }));
    await expect(await canvas.findByText("Gespeichert")).toBeVisible();
    await expect(canvas.getByText("Get-in 16:00")).toBeVisible();
  }}
/>

<Story
  name="WithoutAction"
  {template}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Zeitplan bearbeiten" }));
    await userEvent.click(canvas.getByRole("button", { name: "Fertig" }));
    await expect(canvas.getByText("Get-in 16:00")).toBeVisible();
  }}
/>

<Story
  name="Collapsible"
  args={{ action: "?/timetable", collapsible: true }}
  {template}
  play={async ({ canvas, userEvent }) => {
    const collapse = canvas.getByRole("button", { name: "Zeitplan einklappen" });
    await expect(collapse).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByText("Get-in 16:00")).toBeVisible();

    await userEvent.click(collapse);
    await expect(canvas.queryByText("Get-in 16:00")).toBeNull();
    await expect(canvas.getByText("2 fest")).toBeVisible();
    const expand = canvas.getByRole("button", { name: "Zeitplan ausklappen" });
    await expect(expand).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(expand);
    await expect(canvas.getByText("Get-in 16:00")).toBeVisible();
  }}
/>

<Story
  name="NotCollapsible"
  args={{ action: "?/timetable" }}
  {template}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: "Zeitplan einklappen" })).toBeNull();
  }}
/>

<Story
  name="Viewer"
  args={{ action: "?/timetable" }}
  parameters={asRole("viewer")}
  {template}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: "Zeitplan bearbeiten" })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ action: "?/timetable" }}
  {template}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Edit Zeitplan" })).toHaveAttribute(
      "title",
      en.edit,
    );
  }}
/>

<Story
  name="English collapsible"
  globals={{ locale: "en" }}
  args={{ action: "?/timetable", collapsible: true }}
  {template}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Collapse Zeitplan" }));
    await expect(canvas.getByRole("button", { name: "Expand Zeitplan" })).toBeVisible();
  }}
/>
