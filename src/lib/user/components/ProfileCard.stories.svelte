<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { atPath, buildAuthUser } from "#lib/testing/roles.js";

  import ProfileCard from "./ProfileCard.svelte";

  const user = buildAuthUser("booking");
  const accountUrl = `${faker.internet.url({ appendSlash: false })}/settings/account`;
  const de = getIntlayer("ProfileCard", "de");
  const en = getIntlayer("ProfileCard", "en");
  const startsWith = (text: string) => new RegExp(`^${text}`, "u");

  const { Story } = defineMeta({
    title: "User/ProfileCard",
    component: ProfileCard,
    args: { user, accountUrl },
    parameters: atPath("/more", "booking"),
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("region", { name: de.signedInAs })).toBeVisible();
    await expect(canvas.getByText(user.name)).toBeVisible();
    const link = canvas.getByRole("link", { name: startsWith(String(de.changePicture)) });
    await expect(link).toHaveAttribute("href", accountUrl);
    await expect(link).toHaveAttribute("target", "_blank");
    const refresh = canvas.getByRole("button", { name: startsWith(String(de.refreshPicture)) });
    await expect(refresh).toHaveAttribute("type", "submit");
    await expect(refresh.closest("form")).toHaveAttribute(
      "action",
      "/login?/login&redirectTo=%2Fmore",
    );
  }}
/>

<Story
  name="Without Pocket ID"
  args={{ accountUrl: null }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(user.name)).toBeVisible();
    await expect(canvas.queryByRole("link")).toBeNull();
    await expect(canvas.queryByRole("button")).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("region", { name: en.signedInAs })).toBeVisible();
    await expect(
      canvas.getByRole("link", { name: startsWith(String(en.changePicture)) }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: startsWith(String(en.refreshPicture)) }),
    ).toBeVisible();
  }}
/>
