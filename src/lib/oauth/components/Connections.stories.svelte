<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, spyOn, within } from "storybook/test";

  import { buildConnection } from "#lib/testing/oauthFixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import Connections from "./Connections.svelte";

  const mcpUrl = "https://gigs.example.org/mcp";
  const connection = buildConnection();
  const unnamed = buildConnection({ clientName: "", lastUsedAt: null });
  const de = getIntlayer("Connections", "de");
  const en = getIntlayer("Connections", "en");

  const { Story } = defineMeta({
    title: "OAuth/Connections",
    component: Connections,
    args: { connections: [connection], mcpUrl },
    parameters: asRole("viewer"),
  });
</script>

<Story
  name="Empty"
  args={{ connections: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.none)).toBeVisible();
    await expect(canvas.getByLabelText(de.serverUrl)).toHaveValue(mcpUrl);
  }}
/>

<Story
  name="Connected"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: connection.clientName })).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.disconnect })).toBeVisible();
  }}
/>

<Story
  name="Unnamed and unused"
  args={{ connections: [unnamed] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.unnamedApp })).toBeVisible();
    await expect(canvas.getByText(de.neverUsed, { exact: false })).toBeVisible();
  }}
/>

<Story
  name="Disconnecting"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.disconnect }));
    const dialog = canvas.getByRole("dialog");
    const confirm = within(dialog).getByRole("button", { name: de.disconnect });
    const form = confirm.closest("form");
    await expect(form).toHaveAttribute("action", "?/disconnect");
    await expect(form?.querySelector('input[name="id"]')).toHaveValue(connection.id);
  }}
/>

<Story
  name="Copied"
  args={{ connections: [] }}
  play={async ({ canvas, userEvent }) => {
    const writeText = spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    await userEvent.click(canvas.getByRole("button", { name: de.copy }));
    await expect(writeText).toHaveBeenCalledWith(mcpUrl);
    await expect(await canvas.findByRole("status")).toHaveTextContent(de.copied);
  }}
/>

<Story
  name="Copy failed"
  args={{ connections: [] }}
  play={async ({ canvas, userEvent }) => {
    spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
    await userEvent.click(canvas.getByRole("button", { name: de.copy }));
    await expect(await canvas.findByRole("status")).toHaveTextContent(de.copyFailed);
  }}
/>

<Story
  name="Claude Code command"
  args={{ connections: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.claudeCode)).toHaveValue(
      `claude mcp add --transport http gaffa ${mcpUrl}`,
    );
  }}
/>

<Story
  name="Unnamed in English"
  args={{ connections: [unnamed] }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.unnamedApp })).toBeVisible();
    await expect(canvas.getByText(en.neverUsed, { exact: false })).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.disconnect })).toBeVisible();
    await expect(canvas.getByLabelText(en.serverUrl)).toHaveValue(mcpUrl);
  }}
/>
