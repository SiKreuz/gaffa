<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import Input from "@gaffa/ui/Input.svelte";
  import { Clock } from "@lucide/svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { asRole } from "#lib/testing/roles.js";

  import Section from "./Section.svelte";

  const { Story } = defineMeta({ title: "Components/Section" });

  const de = getIntlayer("Section", "de");
  const en = getIntlayer("Section", "en");
  const sectionForm = getIntlayer("SectionForm", "de");
  const toggle = {
    de: getIntlayer("CollapseToggle", "de"),
    en: getIntlayer("CollapseToggle", "en"),
  };

  const title = faker.lorem.word();
  const metaText = faker.lorem.words(2);
  const summaryText = faker.lorem.sentence();
  const fieldLabel = faker.lorem.word();
  const linkLabel = faker.lorem.words(2);
  const linkHref = `/${faker.lorem.slug()}`;
</script>

{#snippet headerOnly(args: { editing?: boolean })}
  <Section
    id="setlist"
    {title}
    icon={Clock}
    action="?/setlist"
    link={{ href: linkHref, label: linkLabel }}
    {...args}
  >
    {#snippet meta()}
      <span>{metaText}</span>
    {/snippet}
    {#snippet form()}
      <label class="flex flex-col gap-1.5 text-sm">
        {fieldLabel}
        <Input name="field" />
      </label>
    {/snippet}
  </Section>
{/snippet}

{#snippet template(args: { action?: string; collapsible?: boolean })}
  <Section id="timetable" {title} icon={Clock} {...args}>
    {#snippet meta()}
      <span>{metaText}</span>
    {/snippet}
    {#snippet summary()}
      <p>{summaryText}</p>
    {/snippet}
    {#snippet form()}
      <label class="flex flex-col gap-1.5 text-sm">
        {fieldLabel}
        <Input name="field" />
      </label>
    {/snippet}
  </Section>
{/snippet}

<Story
  name="Summary"
  args={{ action: "?/timetable" }}
  {template}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: title })).toBeVisible();
    await expect(canvas.getByText(summaryText)).toBeVisible();
    await expect(canvas.getByText(metaText)).toBeVisible();
    await expect(canvas.queryByRole("textbox", { name: fieldLabel })).toBeNull();
  }}
/>

<Story
  name="EditAndCancel"
  args={{ action: "?/timetable" }}
  {template}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.editTitle({ title }) }));
    await expect(canvas.getByRole("textbox", { name: fieldLabel })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: sectionForm.cancel }));
    await expect(canvas.getByText(summaryText)).toBeVisible();
  }}
/>

<Story
  name="EditAndSave"
  args={{ action: "?/timetable" }}
  {template}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.editTitle({ title }) }));
    await userEvent.click(canvas.getByRole("button", { name: sectionForm.save }));
    await expect(await canvas.findByText(de.saved)).toBeVisible();
    await expect(canvas.getByText(summaryText)).toBeVisible();
  }}
/>

<Story
  name="WithoutAction"
  {template}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.editTitle({ title }) }));
    await userEvent.click(canvas.getByRole("button", { name: de.done }));
    await expect(canvas.getByText(summaryText)).toBeVisible();
  }}
/>

<Story
  name="Collapsible"
  args={{ action: "?/timetable", collapsible: true }}
  {template}
  play={async ({ canvas, userEvent }) => {
    const collapse = canvas.getByRole("button", { name: toggle.de.collapseTitle({ title }) });
    await expect(collapse).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByText(summaryText)).toBeVisible();

    await userEvent.click(collapse);
    await expect(canvas.queryByText(summaryText)).toBeNull();
    await expect(canvas.getByText(metaText)).toBeVisible();
    const expand = canvas.getByRole("button", { name: toggle.de.expandTitle({ title }) });
    await expect(expand).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(expand);
    await expect(canvas.getByText(summaryText)).toBeVisible();
  }}
/>

<Story
  name="HeaderOnlyWithLink"
  template={headerOnly}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(metaText)).toBeVisible();
    await expect(canvas.getByRole("link", { name: linkLabel })).toHaveAttribute("href", linkHref);
    await expect(canvasElement.querySelector("#setlist-body")).toBeNull();
  }}
/>

<Story
  name="HeaderOnlyEditing"
  args={{ editing: true }}
  template={headerOnly}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: fieldLabel })).toBeVisible();
    await expect(canvas.queryByRole("link", { name: linkLabel })).toBeNull();
  }}
/>

<Story
  name="NotCollapsible"
  args={{ action: "?/timetable" }}
  {template}
  play={async ({ canvas }) => {
    await expect(
      canvas.queryByRole("button", { name: toggle.de.collapseTitle({ title }) }),
    ).toBeNull();
  }}
/>

<Story
  name="Viewer"
  args={{ action: "?/timetable" }}
  parameters={asRole("viewer")}
  {template}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: de.editTitle({ title }) })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ action: "?/timetable" }}
  {template}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.editTitle({ title }) })).toHaveAttribute(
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
    await userEvent.click(canvas.getByRole("button", { name: toggle.en.collapseTitle({ title }) }));
    await expect(
      canvas.getByRole("button", { name: toggle.en.expandTitle({ title }) }),
    ).toBeVisible();
  }}
/>
