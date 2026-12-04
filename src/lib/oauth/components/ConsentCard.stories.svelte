<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildConsent } from "#lib/testing/oauthFixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import ConsentCard from "./ConsentCard.svelte";

  const consent = buildConsent();
  const userName = faker.person.fullName();
  const callback = `${consent.fields.redirect_uri}?code=${faker.string.alphanumeric(43)}`;
  const error = faker.lorem.sentence();
  const de = getIntlayer("ConsentCard", "de");
  const en = getIntlayer("ConsentCard", "en");

  const { Story } = defineMeta({
    title: "OAuth/ConsentCard",
    component: ConsentCard,
    args: { consent, userName, location: null },
    parameters: asRole("viewer"),
  });
</script>

<Story
  name="Asking"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent(consent.clientName);
    await expect(canvas.getByText(consent.redirectHost)).toBeVisible();
    await expect(canvas.getByText(userName, { exact: false })).toBeVisible();
    const allow = canvas.getByRole("button", { name: de.allow });
    await expect(allow).toHaveAttribute("formaction", "?/allow");
    await expect(canvas.getByRole("button", { name: de.deny })).toHaveAttribute(
      "formaction",
      "?/deny",
    );
    const form = allow.closest("form");
    await expect(form?.querySelector('input[name="code_challenge"]')).toHaveValue(
      consent.fields.code_challenge,
    );
  }}
/>

<Story
  name="Unnamed app"
  args={{ consent: buildConsent({ clientName: "" }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent(de.unnamedApp);
  }}
/>

<Story
  name="Decided"
  args={{ location: callback }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.continue })).toHaveAttribute("href", callback);
    await expect(canvas.queryByRole("button", { name: de.allow })).toBeNull();
  }}
/>

<Story
  name="Refused"
  args={{ error }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(error);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.allow })).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.deny })).toBeVisible();
    await expect(canvas.getByText(en.disconnectHint)).toBeVisible();
  }}
/>
