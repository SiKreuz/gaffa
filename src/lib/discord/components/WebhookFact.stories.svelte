<script module lang="ts">
  import FactList from "@gigorga/ui/FactList.svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import WebhookFact from "./WebhookFact.svelte";

  const de = getIntlayer("WebhookFact", "de");
  const en = getIntlayer("WebhookFact", "en");
  const url = "https://discord.com/api/webhooks/1234567890/secret-token";
  const masked = "https://discord.com/api/webhooks/1234567890/••••••••";

  const { Story } = defineMeta({
    title: "Discord/WebhookFact",
    component: WebhookFact,
    args: { url },
  });
</script>

{#snippet template(args: { url: string })}
  <FactList>
    <WebhookFact {...args} />
  </FactList>
{/snippet}

<Story
  {template}
  name="Masked"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.webhook)).toBeVisible();
    await expect(canvas.getByText(masked)).toBeVisible();
    await expect(canvas.queryByText(url)).toBeNull();
  }}
/>

<Story
  {template}
  name="Revealed"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.showWebhook }));

    await expect(canvas.getByText(url)).toBeVisible();
    const hide = canvas.getByRole("button", { name: de.hideWebhook });
    await expect(hide).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(hide);

    await expect(canvas.getByText(masked)).toBeVisible();
  }}
/>

<Story
  {template}
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.showWebhook })).toBeVisible();
  }}
/>
