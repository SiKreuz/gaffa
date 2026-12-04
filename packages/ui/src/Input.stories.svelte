<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, fn } from "storybook/test";

  import Input from "./Input.svelte";

  const { Story } = defineMeta({ title: "UI/Input" });

  let linkInput: HTMLInputElement | undefined = $state();

  const cityLabel = faker.lorem.words(1);
  const linkLabel = faker.lorem.words(2);
  const focus = faker.lorem.words(3);
  const searchLabel = faker.lorem.words(4);
  const warning = faker.lorem.words(5);
  const success = faker.lorem.words(6);
  const accent = faker.lorem.words(7);
  const neutral = faker.lorem.words(8);
  const city = faker.location.city();
  const url = faker.internet.url();
  const search = faker.lorem.word();
  const colorLabel = faker.lorem.words(9);
  const hexLabel = faker.lorem.words(10);
</script>

<Story
  name="Default"
  args={{ oninput: fn() }}
  play={async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: cityLabel });
    await userEvent.type(input, city);
    await expect(input).toHaveValue(city);
    await expect(args.oninput).toHaveBeenCalled();
  }}
>
  {#snippet template(args)}
    <Input aria-label={cityLabel} name="city" oninput={args.oninput} />
  {/snippet}
</Story>

<Story
  name="Ref"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: focus }));
    await expect(canvas.getByRole("textbox", { name: linkLabel })).toHaveFocus();
  }}
>
  {#snippet template()}
    <Input aria-label={linkLabel} value={url} bind:ref={linkInput} />
    <button type="button" onclick={() => linkInput?.focus()}>{focus}</button>
  {/snippet}
</Story>

<Story
  name="Color"
  asChild
  play={async ({ canvas }) => {
    const swatch = canvas.getByLabelText(colorLabel);
    const text = canvas.getByRole("textbox", { name: hexLabel });
    await expect(swatch).toHaveValue("#2e8b57");
    await expect(swatch.offsetHeight).toBe(text.offsetHeight);
  }}
>
  <div class="flex items-center gap-3">
    <Input type="color" aria-label={colorLabel} value="#2e8b57" class="w-14" />
    <Input aria-label={hexLabel} value="#2e8b57" class="w-32" />
  </div>
</Story>

<Story
  name="Small"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: searchLabel })).toHaveValue(search);
  }}
>
  <Input aria-label={searchLabel} size="sm" value={search} />
</Story>

<Story
  name="Tones"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: warning })).toBeVisible();
  }}
>
  <div class="flex flex-col gap-2">
    <Input aria-label={warning} tone="warning" value={warning} />
    <Input aria-label={success} tone="success" value={success} />
    <Input aria-label={accent} tone="accent" value={accent} />
    <Input aria-label={neutral} tone="neutral" value={neutral} />
  </div>
</Story>

<Story
  name="OnAPhone"
  asChild
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas }) => {
    const input = canvas.getByRole("textbox");
    await expect(getComputedStyle(input).fontSize).toBe("16px");
  }}
>
  <Input aria-label={cityLabel} />
</Story>
