<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { setActionResult } from "#lib/testing/forms.js";
  import { buildUser } from "#lib/testing/userFixtures.js";

  import RolePicker from "./RolePicker.svelte";

  const de = getIntlayer("RolePicker", "de");
  const member = buildUser({ roles: ["viewer", "booking"] });
  const engineer = buildUser({ roles: ["crew"] });
  const viewer = buildUser({ roles: ["viewer"] });
  const memberName = new RegExp(`^${RegExp.escape(String(de.roles({ name: member.name })))}`, "u");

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
  name="Shows the roles"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: memberName })).toHaveTextContent(
      de.role.booking,
    );
  }}
/>

<Story
  name="Shows a viewer as member"
  args={{ user: viewer }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toHaveTextContent(de.role.viewer);
  }}
/>

<Story
  name="Saves the roles when it closes"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const posted = submittedRoles(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: memberName }));
    await userEvent.click(canvas.getByRole("checkbox", { name: de.role.finance }));
    await userEvent.click(canvas.getByRole("checkbox", { name: de.role.admin }));
    await userEvent.click(canvas.getByRole("checkbox", { name: de.role.booking }));

    await expect(canvas.getByRole("checkbox", { name: de.role.finance })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: de.role.admin })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: de.role.booking })).not.toBeChecked();
    await expect(posted).toHaveLength(0);

    await userEvent.click(canvas.getByRole("button", { expanded: true }));

    await expect(posted).toHaveLength(1);
    await expect(posted[0]?.get("id")).toBe(member.id);
    await expect(posted[0]?.get("booking")).toBeNull();
    await expect(posted[0]?.get("finance")).toBe("on");
    await expect(posted[0]?.get("admin")).toBe("on");
  }}
/>

<Story
  name="Saves a quick second change"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const posted = submittedRoles(canvasElement);
    const trigger = canvas.getByRole("button", { name: memberName });
    await userEvent.click(trigger);
    await userEvent.click(canvas.getByRole("checkbox", { name: de.role.finance }));
    await userEvent.click(trigger);
    await userEvent.click(trigger);
    await userEvent.click(canvas.getByRole("checkbox", { name: de.role.finance }));
    await userEvent.click(trigger);

    await expect(posted).toHaveLength(2);
    await expect(posted[0]?.get("finance")).toBe("on");
    await expect(posted[1]?.get("finance")).toBeNull();
    await expect(trigger).toHaveTextContent(new RegExp(`^${de.role.booking}$`, "u"));
  }}
/>

<Story
  name="Saves nothing when unchanged"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const posted = submittedRoles(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: memberName }));
    await userEvent.click(canvas.getByRole("checkbox", { name: de.role.finance }));
    await userEvent.click(canvas.getByRole("checkbox", { name: de.role.finance }));
    await userEvent.click(canvas.getByRole("button", { expanded: true }));

    await expect(posted).toHaveLength(0);
  }}
/>

<Story
  name="Makes a member crew after a confirmation"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const posted = submittedRoles(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: memberName }));
    await userEvent.click(canvas.getByRole("checkbox", { name: de.role.crew }));

    await expect(canvas.getByRole("checkbox", { name: de.role.booking })).not.toBeChecked();
    await userEvent.click(canvas.getByRole("button", { expanded: true }));

    const dialog = canvas.getByRole("dialog");
    await expect(dialog).toHaveTextContent(de.crewLoses({ name: member.name }));
    await expect(posted).toHaveLength(0);

    await userEvent.click(within(dialog).getByRole("button", { name: de.makeCrew }));

    await expect(posted).toHaveLength(1);
    await expect(posted[0]?.get("crew")).toBe("on");
    await expect(posted[0]?.get("booking")).toBeNull();
    await expect(canvas.queryByRole("dialog")).toBeNull();
  }}
/>

<Story
  name="Keeps the roles when crew is cancelled"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const posted = submittedRoles(canvasElement);
    const trigger = canvas.getByRole("button", { name: memberName });
    await userEvent.click(trigger);
    await userEvent.click(canvas.getByRole("checkbox", { name: de.role.crew }));
    await userEvent.click(trigger);
    await userEvent.click(
      within(canvas.getByRole("dialog")).getByRole("button", { name: de.cancel }),
    );

    await expect(posted).toHaveLength(0);
    await expect(trigger).toHaveTextContent(new RegExp(`^${de.role.booking}$`, "u"));
  }}
/>

<Story
  name="Makes crew a member again"
  args={{ user: engineer }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const posted = submittedRoles(canvasElement);
    await userEvent.click(canvas.getByRole("button"));
    await userEvent.click(canvas.getByRole("checkbox", { name: de.role.booking }));

    await expect(canvas.getByRole("checkbox", { name: de.role.crew })).not.toBeChecked();
    await userEvent.click(canvas.getByRole("button", { expanded: true }));

    await expect(posted).toHaveLength(1);
    await expect(posted[0]?.get("id")).toBe(engineer.id);
    await expect(posted[0]?.get("crew")).toBeNull();
    await expect(posted[0]?.get("booking")).toBe("on");
  }}
/>

<Story
  name="Shows the saved roles again when refused"
  beforeEach={() => {
    setActionResult({ type: "failure", status: 400 });
  }}
  play={async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: memberName });
    await userEvent.click(trigger);
    await userEvent.click(canvas.getByRole("checkbox", { name: de.role.finance }));
    await userEvent.click(canvas.getByRole("button", { expanded: true }));

    await expect(trigger).toHaveTextContent(new RegExp(`^${de.role.booking}$`, "u"));
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    const en = getIntlayer("RolePicker", "en");
    await expect(
      canvas.getByRole("button", {
        name: new RegExp(`^${RegExp.escape(String(en.roles({ name: member.name })))}`, "u"),
      }),
    ).toBeVisible();
  }}
/>
