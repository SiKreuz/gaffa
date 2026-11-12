import { join } from "node:path";

import { defineMain } from "@storybook/sveltekit/node";

export default defineMain({
  framework: "@storybook/sveltekit",
  stories: ["../src/**/*.stories.svelte", "../packages/*/src/**/*.stories.svelte"],
  addons: [
    "@storybook/addon-svelte-csf",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-themes",
    "@storybook/addon-mcp",
  ],
  features: { experimentalReview: true },
  core: { disableTelemetry: true },
  viteFinal: (config) => ({
    ...config,
    plugins: [
      ...(config.plugins ?? []),
      {
        name: "gigorga:mock-app-forms",
        enforce: "post",
        config: () => ({
          resolve: {
            alias: { "$app/forms": join(import.meta.dirname, "../src/lib/testing/forms.ts") },
          },
        }),
      },
    ],
  }),
});
