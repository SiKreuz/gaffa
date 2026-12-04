import { join } from "node:path";

import { defineMain } from "@storybook/sveltekit/node";

const appMedia = /^\/(?:avatars|branding)\//u;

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
        name: "gaffa:no-app-media",
        configureServer(server) {
          // SvelteKit would run hooks.server.ts for these: it opens DATA_DIR and starts the schedule.
          server.middlewares.use((request, response, next) => {
            if (!appMedia.test(request.url ?? "")) {
              next();
              return;
            }
            response.statusCode = 404;
            response.end();
          });
        },
      },
      {
        name: "gaffa:mock-app-forms",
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
