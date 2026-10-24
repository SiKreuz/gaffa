import "../src/app.css";
import { faker } from "@faker-js/faker";
import { withThemeByDataAttribute } from "@storybook/addon-themes";
import type { Preview, SvelteRenderer } from "@storybook/sveltekit";

import { asRole } from "../src/lib/testing/fixtures";
import { setActionResult } from "../src/lib/testing/forms";

faker.seed(24);

const preview: Preview = {
  decorators: [
    withThemeByDataAttribute<SvelteRenderer>({
      attributeName: "data-theme",
      defaultTheme: "light",
      themes: { light: "light", dark: "dark" },
    }),
  ],
  beforeEach: () => {
    setActionResult();
  },
  parameters: { a11y: { test: "error" }, ...asRole("editor") },
};

export default preview;
