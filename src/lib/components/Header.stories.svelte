<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { asRole } from "#lib/testing/fixtures.js";

  import Header from "./Header.svelte";

  const onPage = (path: string, role: Parameters<typeof asRole>[0]) => {
    const parameters = asRole(role);
    const { page } = parameters.sveltekit_experimental.state;
    return {
      layout: "fullscreen",
      sveltekit_experimental: { state: { page: { ...page, url: new URL(path, location.origin) } } },
    };
  };

  const { Story } = defineMeta({
    title: "Components/Header",
    component: Header,
    args: { user: { name: "Kim", email: "kim@example.org" } },
  });
</script>

<Story
  name="Editor"
  parameters={onPage("/venues", "editor")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Venues" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: "Neuer Gig" })).toBeVisible();
    await expect(canvas.queryByRole("link", { name: "Benutzer" })).toBeNull();
  }}
/>

<Story
  name="Admin"
  parameters={onPage("/gigs/1", "admin")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Gigs" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: "Benutzer" })).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={onPage("/", "viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("link", { name: "Neuer Gig" })).toBeNull();
  }}
/>

<Story
  name="LoggedOut"
  args={{ user: null }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("navigation")).toBeNull();
    await expect(canvas.queryByRole("button", { name: "Abmelden" })).toBeNull();
  }}
/>
