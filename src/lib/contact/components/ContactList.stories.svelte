<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { actIdSchema, venueIdSchema } from "#lib/ids.js";
  import { buildContactListItem } from "#lib/testing/contactFixtures.js";

  import ContactList from "./ContactList.svelte";

  const venue = {
    kind: "venue",
    id: venueIdSchema.parse("0195f0a4-7b3c-7d2e-9f10-2a3b4c5d6e7f"),
    name: "Kulturfabrik",
  } as const;
  const act = {
    kind: "act",
    id: actIdSchema.parse("0195f0a4-7b3c-7d2e-9f10-aaaaaaaaaaaa"),
    name: "Neon Ferns",
  } as const;
  const jana = buildContactListItem({
    name: "Jana Krüger",
    roles: ["booker"],
    assignments: [venue, act],
  });
  const paula = buildContactListItem({ name: "Paula Witt", roles: [], assignments: [] });

  const longMail = `${faker.string.alpha(40).toLowerCase()}@${faker.string.alpha(30).toLowerCase()}.de`;
  const phone = faker.phone.number();
  const both = buildContactListItem({
    name: faker.lorem.words(6),
    email: longMail,
    phone,
    assignments: [venue],
  });

  const { Story } = defineMeta({
    title: "Contact/ContactList",
    component: ContactList,
    args: { contacts: [jana, paula] },
  });

  const de = getIntlayer("ContactList", "de");
  const en = getIntlayer("ContactList", "en");
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: jana.name })).toHaveAttribute(
      "href",
      `/contacts/${jana.id}`,
    );
    await expect(canvas.getByRole("link", { name: venue.name })).toHaveAttribute(
      "href",
      `/venues/${venue.id}`,
    );
    await expect(canvas.getByRole("link", { name: act.name })).toHaveAttribute(
      "href",
      `/acts/${act.id}`,
    );
    await expect(canvas.getByText(de.unassigned)).toBeVisible();
  }}
/>

<Story
  name="Filtered"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.filter.none }));

    await expect(canvas.getByRole("button", { name: de.filter.none })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(canvas.queryByRole("link", { name: jana.name })).toBeNull();
    await expect(canvas.getByRole("link", { name: paula.name })).toBeVisible();
  }}
/>

<Story
  name="Searched"
  play={async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("searchbox", { name: de.search }), "neon");

    await expect(canvas.getByRole("link", { name: jana.name })).toBeVisible();
    await expect(canvas.queryByRole("link", { name: paula.name })).toBeNull();
  }}
/>

<Story
  name="NoMatch"
  play={async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("searchbox", { name: de.search }), "zzz");

    await expect(canvas.getByText(de.noMatch)).toBeVisible();
  }}
/>

<Story
  name="Empty"
  args={{ contacts: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.empty)).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.filter.all })).toBeVisible();
    await expect(canvas.getByText(en.unassigned)).toBeVisible();
  }}
/>

<Story
  name="PhoneAndMailInFullOnADesktop"
  args={{ contacts: [jana, both, paula] }}
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("link", { name: longMail })).toBeVisible();
    await expect(canvas.getByRole("link", { name: phone })).toBeVisible();
    const mail = canvas.getByRole("link", { name: longMail });
    await expect(mail.scrollWidth).toBeLessThanOrEqual(mail.clientWidth + 1);
    await expect(overflowing(canvasElement.querySelector("[data-slot=column-list]")!)).toEqual([]);
  }}
/>

<Story
  name="LongMailOnAPhone"
  args={{ contacts: [both] }}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("link", { name: longMail })).toBeVisible();
    await expect(overflowing(canvasElement.querySelector("[data-slot=column-list]")!)).toEqual([]);
  }}
/>
