<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import Button from "@gaffa/ui/Button.svelte";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, waitFor } from "storybook/test";

  import { enhance } from "#lib/enhance.js";
  import { holdActions, setActionResult } from "#lib/testing/forms.js";

  import CreateForm from "./CreateForm.svelte";
  import NotSavedNotice from "./NotSavedNotice.svelte";

  const { Story } = defineMeta({ title: "Components/NotSavedNotice" });

  const label = faker.lorem.word();
  const reason = faker.lorem.sentence(25);
  const de = getIntlayer("NotSavedNotice", "de");
  const en = getIntlayer("NotSavedNotice", "en");
  const { notSaved } = getIntlayer("SaveFailed", "de");

  let formOpen = $state(true);

  function failWith(status: number) {
    setActionResult({ type: "error", status, error: { status, message: reason } });
  }
</script>

{#snippet template(args: { repeat?: boolean })}
  <form method="POST" action="?/answer" {@attach enhance(undefined, { repeat: args.repeat })}>
    <Button type="submit">{label}</Button>
  </form>
  <NotSavedNotice />
{/snippet}

<Story
  name="NotSaved"
  {template}
  beforeEach={() => {
    failWith(500);
  }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole("alert")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await expect(await canvas.findByRole("alert")).toHaveTextContent(notSaved);
    await userEvent.click(canvas.getByRole("button", { name: de.close }));
    await expect(canvas.queryByRole("alert")).toBeNull();
  }}
/>

<Story
  name="GoneOnTheNextSubmit"
  {template}
  beforeEach={() => {
    failWith(500);
  }}
  play={async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: label });
    await userEvent.click(button);
    await expect(await canvas.findByRole("alert")).toBeVisible();
    setActionResult();
    await userEvent.click(button);
    await waitFor(() => expect(canvas.queryByRole("alert")).toBeNull());
  }}
/>

<Story
  name="LongReasonOnAPhone"
  {template}
  globals={{ viewport: { value: "mobile1" } }}
  beforeEach={() => {
    failWith(404);
  }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await expect(await canvas.findByRole("alert")).toHaveTextContent(reason);
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>

<Story
  name="RepeatedChoicesAreAllSent"
  args={{ repeat: true }}
  {template}
  play={async ({ canvas, userEvent }) => {
    const { sent, release } = holdActions();
    await userEvent.dblClick(canvas.getByRole("button", { name: label }));
    await expect(sent).toHaveLength(2);
    release();
  }}
/>

{#snippet closable()}
  {#if formOpen}
    <CreateForm cancelHref="#list" oncancel={() => (formOpen = false)}>{label}</CreateForm>
  {/if}
  <NotSavedNotice />
{/snippet}

<Story
  name="FormClosedWhileSaving"
  template={closable}
  beforeEach={() => {
    formOpen = true;
    failWith(500);
  }}
  play={async ({ canvas, userEvent }) => {
    const form = getIntlayer("CreateForm", "de");
    const { release } = holdActions();
    await userEvent.click(canvas.getByRole("button", { name: form.create }));
    await userEvent.click(canvas.getByRole("link", { name: form.cancel }));
    release();
    await expect(await canvas.findByRole("alert")).toHaveTextContent(notSaved);
  }}
/>

<Story
  name="English"
  {template}
  globals={{ locale: "en" }}
  beforeEach={() => {
    failWith(500);
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await expect(await canvas.findByRole("button", { name: en.close })).toBeVisible();
  }}
/>
