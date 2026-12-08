<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, fn, waitFor } from "storybook/test";
  import type { ComponentProps } from "svelte";
  import { userEvent as browserUserEvent } from "vitest/browser";

  import Button from "./Button.svelte";
  import type { ComboboxCreate } from "./combobox.js";
  import Combobox from "./Combobox.svelte";
  import Field from "./Field.svelte";

  const label = faker.lorem.words(2);
  const placeholder = faker.lorem.words(3);
  const searchLabel = faker.lorem.words(2);
  const emptyText = faker.lorem.sentence();
  const title = faker.lorem.words(2);
  const closeLabel = faker.lorem.word();
  const clearLabel = faker.lorem.words(2);
  const backLabel = faker.lorem.word();
  const createdName = faker.lorem.words(2);
  const footerText = faker.lorem.sentence();
  const outsideLabel = faker.lorem.words(2);
  const menuLabel = faker.lorem.words(2);
  const createLabel = (query: string) => `„${query}“ anlegen`;
  const submit = fn();
  const options = [
    { value: "fabrik", label: "Kulturfabrik", detail: "Moers" },
    { value: "bahnhof", label: "Kulturbahnhof", detail: "Kassel" },
    { value: "gruen", label: "Café Grün", detail: "Köln" },
  ];

  const { Story } = defineMeta({
    title: "UI/Combobox",
    component: Combobox,
    args: {
      options,
      value: null,
      name: "venueId",
      placeholder,
      searchLabel,
      emptyText,
      title,
      closeLabel,
    },
  });

  function hidden(canvasElement: HTMLElement): string | undefined {
    const input = canvasElement.querySelector<HTMLInputElement>("input[name=venueId]");
    return input?.value;
  }
</script>

{#snippet field(args: ComponentProps<typeof Combobox<string>>)}
  <Field {label}><Combobox {...args} /></Field>
{/snippet}

{#snippet withOutside(args: ComponentProps<typeof Combobox<string>>)}
  <div class="flex flex-col gap-40">
    <Field {label}><Combobox {...args} create={createStep} /></Field>
    <Button>{outsideLabel}</Button>
  </div>
{/snippet}

{#snippet menuStep()}
  <Button popovertarget="create-menu">{menuLabel}</Button>
  <div popover="auto" id="create-menu" role="group" aria-label={menuLabel}>{footerText}</div>
{/snippet}

{#snippet note()}
  {footerText}
{/snippet}

{#snippet urlStep()}
  <input type="url" value="band.de" aria-label={backLabel} />
{/snippet}

{#snippet createStep({ query, back, select }: ComboboxCreate<string>)}
  <p>{query}</p>
  <Button onclick={back}>{backLabel}</Button>
  <Button onclick={() => select("fabrik")}>{createdName}</Button>
{/snippet}

<Story
  name="Empty"
  template={field}
  play={async ({ canvas, canvasElement }) => {
    const trigger = canvas.getByRole("button", { name: label });
    await expect(trigger).toHaveTextContent(placeholder);
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(hidden(canvasElement)).toBe("");
  }}
/>

<Story
  name="Selected"
  args={{ value: "bahnhof" }}
  template={field}
  play={async ({ canvas, canvasElement }) => {
    const trigger = canvas.getByRole("button", { name: label });
    await expect(trigger).toHaveTextContent("Kulturbahnhof");
    await expect(trigger).toHaveTextContent("Kassel");
    await expect(trigger).toHaveAccessibleDescription(/Kulturbahnhof/u);
    await expect(hidden(canvasElement)).toBe("bahnhof");
  }}
/>

<Story
  name="Opens a search"
  template={field}
  play={async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: label });
    await userEvent.click(trigger);

    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => expect(canvas.getByRole("combobox", { name: searchLabel })).toHaveFocus());
    await expect(canvas.getByRole("listbox", { name: title })).toBeVisible();
    await expect(canvas.getAllByRole("option")).toHaveLength(3);
  }}
/>

<Story
  name="Filters without case and accents"
  template={field}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox", { name: searchLabel }), "cafe grun");

    const shown = canvas.getAllByRole("option");
    await expect(shown).toHaveLength(1);
    await expect(shown[0]).toHaveTextContent("Café Grün");
  }}
/>

<Story
  name="Picks with the keyboard"
  args={{ onchange: fn() }}
  template={field}
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: label });
    await userEvent.click(trigger);
    const search = canvas.getByRole("combobox", { name: searchLabel });
    await userEvent.type(search, "kultur");
    await userEvent.keyboard("{ArrowDown}");

    await expect(canvas.getByRole("option", { name: /Kulturbahnhof/u })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await userEvent.keyboard("{Enter}");
    await expect(trigger).toHaveTextContent("Kulturbahnhof");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(hidden(canvasElement)).toBe("bahnhof");
    await expect(args.onchange).toHaveBeenCalledWith("bahnhof");
  }}
/>

<Story
  name="Picks with a click"
  template={field}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: label });
    await userEvent.click(trigger);
    await userEvent.click(canvas.getByRole("option", { name: /Café Grün/u }));

    await expect(trigger).toHaveTextContent("Café Grün");
    await expect(hidden(canvasElement)).toBe("gruen");
  }}
/>

<Story
  name="Enter does not submit the form"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox", { name: searchLabel }), "kultur{Enter}");

    await expect(submit).not.toHaveBeenCalled();
    await expect(canvas.getByRole("button", { name: label })).toHaveTextContent("Kulturfabrik");
  }}
>
  {#snippet template(args)}
    <form
      onsubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <Field {label}><Combobox {...args} /></Field>
    </form>
  {/snippet}
</Story>

<Story
  name="Says when nothing matches"
  template={field}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox", { name: searchLabel }), "xyz");

    await expect(canvas.getByRole("status")).toHaveTextContent(emptyText);
    await expect(canvas.queryAllByRole("option")).toHaveLength(0);
  }}
/>

<Story
  name="Offers to create a missing entry"
  args={{ createLabel }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox", { name: searchLabel }), "Werk 2");

    const create = canvas.getByRole("option", { name: "„Werk 2“ anlegen" });
    await expect(create).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("Werk 2")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: backLabel }));
    await expect(canvas.getByRole("combobox", { name: searchLabel })).toHaveValue("Werk 2");
  }}
>
  {#snippet template(args)}
    <Field {label}><Combobox {...args} create={createStep} /></Field>
  {/snippet}
</Story>

<Story
  name="Selects what the create step made"
  args={{ createLabel }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: label });
    await userEvent.click(trigger);
    await userEvent.type(canvas.getByRole("combobox", { name: searchLabel }), "Werk 2");
    await userEvent.click(canvas.getByRole("option", { name: "„Werk 2“ anlegen" }));
    await userEvent.click(canvas.getByRole("button", { name: createdName }));

    await expect(trigger).toHaveTextContent("Kulturfabrik");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(hidden(canvasElement)).toBe("fabrik");
  }}
>
  {#snippet template(args)}
    <Field {label}><Combobox {...args} create={createStep} /></Field>
  {/snippet}
</Story>

<Story
  name="Creates without a step"
  args={{ createLabel, oncreate: fn() }}
  template={field}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox", { name: searchLabel }), "Werk 2");
    await userEvent.click(canvas.getByRole("option", { name: "„Werk 2“ anlegen" }));

    await expect(args.oncreate).toHaveBeenCalledWith(expect.objectContaining({ query: "Werk 2" }));
  }}
/>

<Story
  name="Hides create on an exact match"
  args={{ createLabel }}
  template={field}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox", { name: searchLabel }), "kulturfabrik");

    await expect(canvas.getAllByRole("option")).toHaveLength(1);
    await expect(canvas.getByRole("option")).toHaveTextContent("Kulturfabrik");
  }}
/>

<Story
  name="Clears"
  args={{ value: "gruen", clearLabel, onchange: fn() }}
  template={field}
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: clearLabel }));

    await expect(canvas.getByRole("button", { name: label })).toHaveTextContent(placeholder);
    await expect(hidden(canvasElement)).toBe("");
    await expect(args.onchange).toHaveBeenCalledWith(null);
  }}
/>

<Story
  name="Not clearable when empty"
  args={{ clearLabel }}
  template={field}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: clearLabel })).toBeNull();
  }}
/>

<Story
  name="Named without a field"
  args={{ label, value: "fabrik" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: `${label} Kulturfabrik Moers` })).toBeVisible();
  }}
/>

<Story
  name="Full screen on a phone"
  globals={{ viewport: { value: "mobile2" } }}
  template={field}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));

    await expect(canvas.getByText(title)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: closeLabel }));
    await expect(canvas.getByRole("button", { name: label })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  }}
/>

<Story
  name="No phone header on a desktop"
  template={field}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));

    await expect(canvas.getByText(title)).not.toBeVisible();
  }}
/>

<Story
  name="A closed create step does not block the form"
  args={{ createLabel }}
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox", { name: searchLabel }), "Werk 2{Enter}");
    await expect(canvas.getByRole("textbox", { name: backLabel })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: closeLabel }));
    await userEvent.click(canvas.getByRole("button", { name: createdName }));

    await expect(submit).toHaveBeenCalled();
  }}
>
  {#snippet template(args)}
    <form
      onsubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <Field {label}><Combobox {...args} create={urlStep} /></Field>
      <button type="submit">{createdName}</button>
    </form>
  {/snippet}
</Story>

<Story
  name="Closes on an outside click"
  template={withOutside}
  play={async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: label });
    await browserUserEvent.click(trigger);
    await expect(canvas.getByRole("listbox", { name: title })).toBeVisible();
    await browserUserEvent.click(canvas.getByRole("button", { name: outsideLabel }));

    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  }}
/>

<Story
  name="Closes on Escape"
  template={field}
  play={async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: label });
    await browserUserEvent.click(trigger);
    await waitFor(() => expect(canvas.getByRole("combobox", { name: searchLabel })).toHaveFocus());
    await browserUserEvent.keyboard("{Escape}");

    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toHaveFocus();
  }}
/>

<Story
  name="Closes on Escape from the trigger"
  template={field}
  play={async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: label });
    await browserUserEvent.click(trigger);
    await waitFor(() => expect(canvas.getByRole("combobox", { name: searchLabel })).toHaveFocus());
    await browserUserEvent.keyboard("{Shift>}{Tab}{/Shift}");
    await expect(trigger).toHaveFocus();
    await browserUserEvent.keyboard("{Escape}");

    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  }}
/>

<Story
  name="A scrolling touch outside keeps the list open"
  template={withOutside}
  play={async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: label });
    await browserUserEvent.click(trigger);
    const outside = canvas.getByRole("button", { name: outsideLabel });
    outside.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    outside.dispatchEvent(new PointerEvent("pointercancel", { bubbles: true }));

    await expect(canvas.getByRole("listbox", { name: title })).toBeVisible();
  }}
/>

<Story
  name="Escape closes a popover inside the create step first"
  args={{ createLabel }}
  play={async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: label });
    await browserUserEvent.click(trigger);
    await browserUserEvent.type(
      canvas.getByRole("combobox", { name: searchLabel }),
      "Werk 2{Enter}",
    );
    await browserUserEvent.click(canvas.getByRole("button", { name: menuLabel }));
    const menu = canvas.getByRole("group", { name: menuLabel });
    await expect(menu).toBeVisible();
    await browserUserEvent.keyboard("{Escape}");

    await expect(menu).not.toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
  }}
>
  {#snippet template(args)}
    <Field {label}><Combobox {...args} create={menuStep} /></Field>
  {/snippet}
</Story>

<Story
  name="Keeps the create step open on an outside click"
  args={{ createLabel }}
  template={withOutside}
  play={async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: label });
    await browserUserEvent.click(trigger);
    await browserUserEvent.type(
      canvas.getByRole("combobox", { name: searchLabel }),
      "Werk 2{Enter}",
    );
    await browserUserEvent.click(canvas.getByRole("button", { name: outsideLabel }));
    await browserUserEvent.click(trigger);

    await expect(canvas.getByText("Werk 2")).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
  }}
/>

<Story
  name="Keeps the create step open on Escape"
  args={{ createLabel }}
  template={withOutside}
  play={async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: label });
    await browserUserEvent.click(trigger);
    await browserUserEvent.type(
      canvas.getByRole("combobox", { name: searchLabel }),
      "Werk 2{Enter}",
    );
    await browserUserEvent.keyboard("{Escape}");

    await expect(canvas.getByText("Werk 2")).toBeVisible();
    await browserUserEvent.click(canvas.getByRole("button", { name: backLabel }));
    await browserUserEvent.keyboard("{Escape}");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  }}
/>

<Story
  name="Clears a value that is not among the options"
  args={{ value: "gone", clearLabel }}
  template={field}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: clearLabel }));

    await expect(hidden(canvasElement)).toBe("");
  }}
/>

<Story
  name="Leaves the search to onsearch"
  args={{ onsearch: fn() }}
  template={field}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await expect(args.onsearch).toHaveBeenCalledWith("");
    await userEvent.type(canvas.getByRole("combobox", { name: searchLabel }), "zzz");

    await expect(args.onsearch).toHaveBeenLastCalledWith("zzz");
    await expect(canvas.getAllByRole("option")).toHaveLength(options.length);
  }}
/>

<Story
  name="Shows a chosen option that is not among the options"
  args={{
    options: [],
    value: "elsewhere",
    chosen: { value: "elsewhere", label: "Hauptstraße 1", detail: "Ulm" },
  }}
  template={field}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: label })).toHaveTextContent("Hauptstraße 1");
  }}
/>

<Story
  name="Announces a status next to the options"
  args={{ statusText: "3 found" }}
  template={field}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));

    await expect(canvas.getByRole("status")).toHaveTextContent("3 found");
    await expect(canvas.getAllByRole("option")).toHaveLength(options.length);
  }}
/>

<Story
  name="Shows a footer under the options"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));

    await expect(canvas.getByText(footerText)).toBeVisible();
    await expect(canvas.getAllByRole("option")).toHaveLength(options.length);
  }}
>
  {#snippet template(args)}
    <Field {label}><Combobox {...args} footer={note} /></Field>
  {/snippet}
</Story>
