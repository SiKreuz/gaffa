<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { expect, fn } from "storybook/test";

  import Field from "./Field.svelte";
  import FileInput from "./FileInput.svelte";
  import { overflowing } from "./overflow.js";

  const { Story } = defineMeta({ title: "UI/FileInput" });

  const fieldLabel = faker.lorem.words(2);
  const buttonLabel = faker.lorem.words(2);
  const emptyText = faker.lorem.words(3);
  const clearLabel = faker.lorem.words(4);
  const hint = faker.lorem.sentence();
  const error = faker.lorem.sentence();
  const resetLabel = faker.lorem.words(5);
  const fileName = `${faker.system.fileName({ extensionCount: 0 })}.pdf`;
  const longFileName = `${faker.string.alpha(120)}.pdf`;

  let picker: ReturnType<typeof FileInput> | undefined = $state();

  function pdf(name: string): File {
    return new File(["%PDF"], name, { type: "application/pdf" });
  }

  function fileInput(canvasElement: HTMLElement): HTMLInputElement {
    const input = canvasElement.querySelector("input[type=file]");
    if (!(input instanceof HTMLInputElement)) {
      throw new TypeError("no file input");
    }
    return input;
  }
</script>

<Story
  name="Default"
  args={{ onchange: fn() }}
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    const input = fileInput(canvasElement);
    await expect(canvas.getByText(emptyText)).toBeVisible();
    await expect(canvas.getByText(buttonLabel)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: clearLabel })).toBeNull();

    await userEvent.upload(input, pdf(fileName));
    await expect(canvas.getByText(fileName)).toBeVisible();
    await expect(canvas.queryByText(emptyText)).toBeNull();
    await expect(args.onchange).toHaveBeenCalledOnce();

    await userEvent.click(canvas.getByRole("button", { name: clearLabel }));
    await expect(input.files?.length ?? 0).toBe(0);
    await expect(canvas.getByText(emptyText)).toBeVisible();
    await expect(args.onchange).toHaveBeenCalledTimes(2);
  }}
>
  {#snippet template(args)}
    <FileInput
      name="file"
      aria-label={fieldLabel}
      {buttonLabel}
      {emptyText}
      {clearLabel}
      onchange={args.onchange}
    />
  {/snippet}
</Story>

<Story
  name="InAField"
  asChild
  play={async ({ canvas }) => {
    const input = canvas.getByLabelText(fieldLabel, { exact: false });
    await expect(input).toHaveAttribute("type", "file");
    await expect(input).toHaveAccessibleDescription(hint);
  }}
>
  <Field label={fieldLabel} {hint}>
    <FileInput name="file" accept="application/pdf" {buttonLabel} {emptyText} {clearLabel} />
  </Field>
</Story>

<Story
  name="Invalid"
  asChild
  play={async ({ canvas }) => {
    const input = canvas.getByLabelText(fieldLabel, { exact: false });
    await expect(input).toBeInvalid();
    await expect(input).toHaveAccessibleDescription(error);
  }}
>
  <Field label={fieldLabel} {error}>
    <FileInput name="file" {buttonLabel} {emptyText} {clearLabel} />
  </Field>
</Story>

<Story
  name="RefusedFileCanBePickedAgain"
  args={{ onchange: fn() }}
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    const input = fileInput(canvasElement);
    const file = pdf(fileName);
    await userEvent.upload(input, file);
    await expect(args.onchange).toHaveBeenCalledOnce();

    await userEvent.upload(input, file);

    await expect(args.onchange).toHaveBeenLastCalledWith(
      expect.objectContaining({ target: input }),
    );
    await expect(args.onchange).toHaveBeenCalledTimes(3);
    await expect(canvas.getByText(fileName)).toBeVisible();
    await expect(input.files).toHaveLength(1);
  }}
>
  {#snippet template(args)}
    <Field label={fieldLabel} {error}>
      <FileInput name="file" {buttonLabel} {emptyText} {clearLabel} onchange={args.onchange} />
    </Field>
  {/snippet}
</Story>

<Story
  name="FormReset"
  asChild
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.upload(fileInput(canvasElement), pdf(fileName));
    await expect(canvas.getByText(fileName)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: resetLabel }));
    await expect(canvas.getByText(emptyText)).toBeVisible();
  }}
>
  <form>
    <FileInput name="file" aria-label={fieldLabel} {buttonLabel} {emptyText} {clearLabel} />
    <button type="reset">{resetLabel}</button>
  </form>
</Story>

<Story
  name="ClearedByTheCaller"
  asChild
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.upload(fileInput(canvasElement), pdf(fileName));
    await userEvent.click(canvas.getByRole("button", { name: resetLabel }));
    await expect(canvas.getByText(emptyText)).toBeVisible();
    await expect(fileInput(canvasElement).files?.length ?? 0).toBe(0);
  }}
>
  <FileInput
    name="file"
    aria-label={fieldLabel}
    {buttonLabel}
    {emptyText}
    {clearLabel}
    bind:this={picker}
  />
  <button type="button" onclick={() => picker?.clear()}>{resetLabel}</button>
</Story>

<Story
  name="Small"
  asChild
  play={async ({ canvas, canvasElement }) => {
    const box = fileInput(canvasElement).closest("[data-slot=file-input]");
    await expect(box).toHaveProperty("offsetHeight", 36);
    const outer = box?.getBoundingClientRect();
    const inner = canvas.getByText(buttonLabel).getBoundingClientRect();
    await expect(inner.top).toBeGreaterThan(outer?.top ?? Infinity);
    await expect(inner.bottom).toBeLessThan(outer?.bottom ?? -Infinity);
  }}
>
  <FileInput size="sm" aria-label={fieldLabel} {buttonLabel} {emptyText} {clearLabel} />
</Story>

<Story
  name="Disabled"
  asChild
  play={async ({ canvasElement }) => {
    await expect(fileInput(canvasElement)).toBeDisabled();
  }}
>
  <FileInput disabled aria-label={fieldLabel} {buttonLabel} {emptyText} {clearLabel} />
</Story>

<Story
  name="OnAPhone"
  asChild
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.upload(fileInput(canvasElement), pdf(longFileName));
    await expect(canvas.getByText(longFileName)).toBeVisible();
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
>
  <Field label={fieldLabel}>
    <FileInput name="file" {buttonLabel} {emptyText} {clearLabel} />
  </Field>
</Story>
