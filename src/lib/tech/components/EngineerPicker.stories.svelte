<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import Field from "@gaffa/ui/Field.svelte";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";
  import type { ComponentProps } from "svelte";

  import { hiddenValue, posted } from "#lib/testing/dom.js";
  import { buildMember } from "#lib/testing/fixtures.js";
  import { fakeId } from "#lib/testing/ids.js";

  import EngineerPicker from "./EngineerPicker.svelte";

  const de = getIntlayer("EngineerPicker", "de");
  const en = getIntlayer("EngineerPicker", "en");
  const form = getIntlayer("QuickCreateForm", "de");
  const label = faker.lorem.words(2);
  const assigned = buildMember();
  const second = buildMember();
  const available = buildMember();
  const crew = [assigned, second, available];
  const typed = faker.person.fullName();
  const createdId = fakeId("user");

  const { Story } = defineMeta({
    title: "Tech/EngineerPicker",
    component: EngineerPicker,
    args: {
      crew,
      quickCreate: fn(() =>
        Promise.resolve({ ok: true as const, created: { id: createdId, name: typed, city: "" } }),
      ),
    },
  });
</script>

{#snippet field(args: ComponentProps<typeof EngineerPicker>)}
  <Field {label}><EngineerPicker {...args} /></Field>
{/snippet}

<Story
  name="Creates an engineer without an account"
  template={field}
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox"), typed);
    await userEvent.click(canvas.getByRole("option", { name: de.createLabel({ query: typed }) }));
    await expect(await canvas.findByText(de.createHint)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: form.create }));

    await expect(args.quickCreate).toHaveBeenCalledWith({ name: typed });
    await expect(canvas.getByRole("button", { name: label })).toHaveTextContent(de.addPlaceholder);
    await expect(canvas.getByRole("list", { name: de.picked })).toHaveTextContent(typed);
    await expect(posted(canvasElement, "soundEngineers")).toEqual([createdId]);
  }}
/>

<Story
  name="Picks a second engineer"
  template={field}
  args={{ picked: [assigned.id] }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await expect(canvas.queryByRole("option", { name: assigned.name })).toBeNull();
    await userEvent.click(canvas.getByRole("option", { name: second.name }));

    const picked = canvas.getByRole("list", { name: de.picked });
    await expect(picked).toHaveTextContent(assigned.name);
    await expect(picked).toHaveTextContent(second.name);
    await expect(posted(canvasElement, "soundEngineers")).toEqual([assigned.id, second.id]);
  }}
/>

<Story
  name="Puts who is available first and marks who can't"
  template={field}
  args={{
    picked: [assigned.id],
    replies: [
      { ...assigned, answer: "no" },
      { ...available, answer: "yes" },
    ],
  }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("list", { name: de.picked })).toHaveTextContent(
      `${assigned.name} · ${de.reply.no}`,
    );
    await userEvent.click(canvas.getByRole("button", { name: label }));
    const options = canvas.getAllByRole("option").map((option) => option.textContent);
    await expect(options[1]).toContain(available.name);
    await expect(options[1]).toContain(de.reply.yes);
    await expect(options[2]).toContain(second.name);
  }}
/>

<Story
  name="The house engineer replaces everyone"
  template={field}
  args={{ picked: [assigned.id, second.id] }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.click(canvas.getByRole("option", { name: de.houseEngineer }));

    await expect(posted(canvasElement, "soundEngineers")).toEqual([]);
    await expect(hiddenValue(canvasElement, "houseEngineer")).toBe("on");
    await expect(canvas.getByRole("list", { name: de.picked })).not.toHaveTextContent(
      assigned.name,
    );
  }}
/>

<Story
  name="A person replaces the house engineer"
  template={field}
  args={{ houseEngineer: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole("button", { name: label })).toHaveTextContent(
      de.insteadPlaceholder,
    );
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.click(canvas.getByRole("option", { name: second.name }));

    await expect(posted(canvasElement, "soundEngineers")).toEqual([second.id]);
    await expect(hiddenValue(canvasElement, "houseEngineer")).toBe("");
  }}
/>

<Story
  name="Takes one engineer off"
  template={field}
  args={{ picked: [assigned.id, second.id] }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: de.removePerson({ name: assigned.name }) }),
    );

    await expect(posted(canvasElement, "soundEngineers")).toEqual([second.id]);
    await expect(canvas.getByRole("button", { name: label })).toHaveFocus();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  template={field}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: label })).toHaveTextContent(en.placeholder);
  }}
/>
