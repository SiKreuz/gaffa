<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, waitFor } from "storybook/test";

  import { submittedActions } from "#lib/testing/dom.js";
  import { buildMember } from "#lib/testing/fixtures.js";
  import { setActionResult } from "#lib/testing/forms.js";
  import { fakeId } from "#lib/testing/ids.js";

  import GuestAssign from "./GuestAssign.svelte";

  const [tom, lena, finn] = [buildMember(), buildMember(), buildMember()];
  const lodgingId = fakeId("lodging");

  function submittedForms(root: HTMLElement): FormData[] {
    const forms: FormData[] = [];
    root.addEventListener("submit", (event) => {
      if (event.target instanceof HTMLFormElement) {
        forms.push(new FormData(event.target));
      }
    });
    return forms;
  }
  const spot = faker.lorem.word();
  const otherSpot = faker.lorem.word();
  const de = getIntlayer("GuestAssign", "de");
  const en = getIntlayer("GuestAssign", "en");
  const assign = String(de.assign({ spot }));

  const { Story } = defineMeta({
    title: "Hospitality/GuestAssign",
    component: GuestAssign,
    args: {
      lodgingId,
      spot,
      candidates: [tom, lena, finn],
      guestIds: [tom.id],
      elsewhere: { [lena.id]: otherSpot },
    },
  });
</script>

<Story
  name="Closed"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: assign })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  }}
/>

<Story
  name="Open"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: assign }));

    const group = canvas.getByRole("group", { name: assign });
    await expect(group).toBeVisible();
    await expect(canvas.getByRole("checkbox", { name: tom.name })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: lena.name })).not.toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: lena.name })).toHaveAccessibleDescription(
      otherSpot,
    );
    await expect(canvas.getByText(de.unplaced)).toBeVisible();
  }}
/>

<Story
  name="Places a member"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const actions = submittedActions(canvasElement);
    const forms = submittedForms(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: assign }));

    await userEvent.click(canvas.getByRole("checkbox", { name: finn.name }));

    await expect(actions).toStrictEqual(["?/placeGuest"]);
    await expect(Object.fromEntries(forms[0] ?? [])).toStrictEqual({
      lodgingId,
      userId: finn.id,
      sleeps: "on",
    });
  }}
/>

<Story
  name="Removes a member"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const forms = submittedForms(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: assign }));

    await userEvent.click(canvas.getByRole("checkbox", { name: tom.name }));

    await expect(Object.fromEntries(forms[0] ?? [])).toStrictEqual({ lodgingId, userId: tom.id });
  }}
/>

<Story
  name="Restores the box when saving fails"
  beforeEach={() => {
    setActionResult({ type: "failure", status: 400 });
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: assign }));
    const box = canvas.getByRole("checkbox", { name: finn.name });

    await userEvent.click(box);

    await waitFor(() => expect(box).not.toBeChecked());
  }}
/>

<Story
  name="Nobody coming"
  args={{ candidates: [], guestIds: [], elsewhere: {} }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: assign }));

    await expect(canvas.getByText(de.nobody)).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: String(en.assign({ spot })) })).toBeVisible();
  }}
/>
