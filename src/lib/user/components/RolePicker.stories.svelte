<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildUser } from "#lib/testing/userFixtures.js";

  import RolePicker from "./RolePicker.svelte";

  const de = getIntlayer("RolePicker", "de");
  const member = buildUser({ roles: ["viewer", "booking"] });
  const engineer = buildUser({ roles: ["crew"] });

  function submittedRoles(root: HTMLElement): FormData[] {
    const posted: FormData[] = [];
    root.addEventListener("submit", (event) => {
      if (event.target instanceof HTMLFormElement) {
        posted.push(new FormData(event.target));
      }
    });
    return posted;
  }

  const { Story } = defineMeta({
    title: "User/RolePicker",
    component: RolePicker,
    args: { user: member },
  });
</script>

<Story
  name="Adds a role to a member"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const posted = submittedRoles(canvasElement);
    await expect(canvas.getByRole("checkbox", { name: de.role.booking })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: de.role.finance })).not.toBeChecked();

    await userEvent.click(canvas.getByRole("checkbox", { name: de.role.finance }));

    await expect(posted).toHaveLength(1);
    await expect(posted[0]?.get("id")).toBe(member.id);
    await expect(posted[0]?.get("booking")).toBe("on");
    await expect(posted[0]?.get("finance")).toBe("on");
  }}
/>

<Story
  name="Crew has no band roles"
  args={{ user: engineer }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("checkbox", { name: de.role.crew })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: de.role.booking })).toBeDisabled();
    await expect(canvas.getByRole("checkbox", { name: de.role.admin })).toBeDisabled();
  }}
/>

<Story
  name="Makes a member crew"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const posted = submittedRoles(canvasElement);

    await userEvent.click(canvas.getByRole("checkbox", { name: de.role.crew }));

    await expect(posted[0]?.get("crew")).toBe("on");
  }}
/>

<Story
  name="Makes crew a member again"
  args={{ user: engineer }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const posted = submittedRoles(canvasElement);

    await userEvent.click(canvas.getByRole("checkbox", { name: de.role.crew }));

    await expect(posted).toHaveLength(1);
    await expect(posted[0]?.get("id")).toBe(engineer.id);
    await expect(posted[0]?.get("crew")).toBeNull();
    await expect(posted[0]?.get("booking")).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    const en = getIntlayer("RolePicker", "en");
    await expect(
      canvas.getByRole("group", { name: en.roles({ name: member.name }) }),
    ).toBeVisible();
  }}
/>
