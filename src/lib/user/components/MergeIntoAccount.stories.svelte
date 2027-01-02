<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { submittedActions } from "#lib/testing/dom.js";
  import { buildUser } from "#lib/testing/userFixtures.js";

  import MergeIntoAccount from "./MergeIntoAccount.svelte";

  const de = getIntlayer("MergeIntoAccount", "de");
  const en = getIntlayer("MergeIntoAccount", "en");
  const engineer = buildUser({ roles: ["crew"], hasAccount: false });
  const account = buildUser({ roles: ["viewer"] });
  const editor = buildUser({ roles: ["viewer", "booking"] });

  const { Story } = defineMeta({
    title: "User/MergeIntoAccount",
    component: MergeIntoAccount,
    args: { engineer, accounts: [account, editor] },
  });
</script>

<Story
  name="Merges into the chosen account"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const submitted = submittedActions(canvasElement);
    await expect(canvas.queryByRole("button", { name: de.merge })).toBeNull();

    await userEvent.selectOptions(canvas.getByRole("combobox", { name: de.account }), account.id);
    await userEvent.click(canvas.getByRole("button", { name: de.merge }));
    const dialog = canvas.getByRole("dialog");
    await expect(dialog).toHaveTextContent(de.becomesCrew({ account: account.name }));
    await expect(dialog).toHaveTextContent(de.crewLoses({ name: account.name }));
    await userEvent.click(within(dialog).getByRole("button", { name: de.merge }));

    await expect(submitted).toStrictEqual(["?/merge"]);
  }}
/>

<Story
  name="Keeps an editor's role"
  play={async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: de.account }), editor.id);
    await userEvent.click(canvas.getByRole("button", { name: de.merge }));

    await expect(canvas.getByRole("dialog")).not.toHaveTextContent(
      de.becomesCrew({ account: editor.name }),
    );
  }}
/>

<Story
  name="Without accounts to merge into"
  args={{ accounts: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.noAccounts)).toBeVisible();
    await expect(canvas.queryByRole("combobox")).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("combobox", { name: en.account })).toBeVisible();
  }}
/>
