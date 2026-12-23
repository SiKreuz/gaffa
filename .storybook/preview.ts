import "../src/app.css";
import { page } from "$app/state";
import { faker } from "@faker-js/faker/locale/en";
import { withThemeByDataAttribute } from "@storybook/addon-themes";
import type { Preview, SvelteRenderer } from "@storybook/sveltekit";
import { MINIMAL_VIEWPORTS } from "storybook/viewport";

import LocaleProvider from "../src/lib/i18n/components/LocaleProvider.svelte";
import { toLocale } from "../src/lib/i18n/locale";
import { setActionResult } from "../src/lib/testing/forms";
import { asRole } from "../src/lib/testing/roles";

faker.seed(24);

const preview: Preview = {
  globalTypes: {
    locale: {
      description: "Sprache",
      toolbar: {
        icon: "globe",
        items: [
          { value: "de", title: "Deutsch" },
          { value: "en", title: "English" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { locale: "de" },
  decorators: [
    (_, { globals }) => ({
      Component: LocaleProvider,
      props: { locale: toLocale(globals.locale) },
    }),
    withThemeByDataAttribute<SvelteRenderer>({
      attributeName: "data-theme",
      defaultTheme: "light",
      themes: { light: "light", dark: "dark" },
    }),
  ],
  beforeEach: ({ parameters }) => {
    setActionResult();
    Object.assign(page, parameters.page);
  },
  parameters: {
    a11y: { test: "error" },
    viewport: {
      options: {
        ...MINIMAL_VIEWPORTS,
        laptop: { name: "Laptop", styles: { width: "1280px", height: "800px" }, type: "desktop" },
      },
    },
    ...asRole("logistics", "booking", "finance"),
  },
};

export default preview;
