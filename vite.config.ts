import { join } from "node:path";

import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import adapter from "@sveltejs/adapter-bun";
import { sveltekit } from "@sveltejs/kit/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, lazyPlugins } from "vite-plus";
import { playwright } from "vite-plus/test/browser-playwright";

const generated = [
  { auto: true },
  "!.svelte-kit/**",
  "!.svelte-kit",
  "!build/**",
  "!build",
  "!node_modules/.vite/**",
  "!node_modules/.cache/**",
  "!node_modules/$app/types/**",
  "!storybook-static/**",
  "!storybook-static",
  "!.intlayer/**",
  "!.intlayer",
];

const fakerRoot = {
  name: "@faker-js/faker",
  message: "Import @faker-js/faker/locale/en: the root entry loads all of faker's locales.",
};

export default defineConfig({
  defaultPackage: ".",
  plugins: lazyPlugins(async () => [
    // Importing vite-intlayer already loads its config, which warns until `sync` has run.
    (await import("vite-intlayer")).intlayer(),
    tailwindcss(),
    sveltekit({
      adapter: adapter({
        precompress: true,
        serverOptions: { maxRequestBodySize: 26 * 1024 * 1024 },
      }),
      // The origin check runs in hooks.server.ts, which exempts the OAuth token endpoints.
      csrf: { trustedOrigins: ["*"] },
      csp: {
        mode: "auto",
        directives: {
          "default-src": ["self"],
          "script-src": ["self"],
          "style-src": ["self", "unsafe-inline"],
          "img-src": ["self", "data:"],
          "connect-src": ["self"],
          "frame-ancestors": ["none"],
          "base-uri": ["self"],
          "object-src": ["none"],
        },
      },
    }),
  ]),
  run: {
    tasks: {
      dev: { command: "bun --bun vp dev", cache: false, dependsOn: ["migrate"] },
      build: { command: "bun --bun vp build", cache: { input: generated } },
      start: {
        command: "bun --disallow-code-generation-from-strings=strict ./build/index.js",
        cache: false,
        dependsOn: ["build"],
      },
      test: { command: "vp run test:unit && vp run test:stories", cache: false },
      "test:unit": {
        command:
          "bun test --parallel --no-isolate --only-failures src packages ./scripts ./.claude/hooks",
        dependsOn: ["intlayer"],
        cache: { input: generated, untrackedEnv: ["GITHUB_*"] },
      },
      "test:stories": {
        command: "bun --bun vp test run --project storybook",
        cache: { input: generated, untrackedEnv: ["GITHUB_*", "VITEST_MAX_WORKERS"] },
      },
      sync: { command: "svelte-kit sync", cache: false },
      intlayer: {
        dependsOn: ["sync"],
        // A cached build restores its old lock file, and svelte-check then regenerates the types while it reads them.
        command: "intlayer build",
        cache: false,
      },
      patches: { command: "bun scripts/checkPatches.ts", cache: false },
      check: {
        dependsOn: ["patches", "intlayer"],
        command:
          "bun fmt --check && bun lint && svelte-check --tsgo --fail-on-warnings --tsconfig ./tsconfig.svelte.json && knip --no-progress",
        cache: { input: generated },
      },
      knip: { command: "knip --no-progress", cache: false },
      audit: { command: "bun audit --prod --audit-level=high", cache: false },
      fix: { command: "bun lint --fix; s=$?; bun fmt && exit $s", cache: false },
      storybook: { command: "bun --bun storybook dev -p 6006 --ci", cache: false },
      "build-storybook": { command: "bun --bun storybook build", cache: { input: generated } },
      "release:version": { command: "changeset version && bun fmt CHANGELOG.md", cache: false },
      migrate: { command: "bunx --bun prisma db migrate", cache: false },
    },
  },
  fmt: {
    printWidth: 100,
    sortImports: true,
    sortTailwindcss: { stylesheet: "./src/app.css" },
    svelte: true,
    ignorePatterns: [
      "build/**",
      ".svelte-kit/**",
      "storybook-static/**",
      ".intlayer/**",
      ".claude/skills/prisma-8/**",
      "prisma/contract.*",
      "prisma/migrations/**",
    ],
  },
  lint: {
    plugins: ["typescript", "unicorn", "oxc", "import", "vitest", "promise"],
    categories: {
      correctness: "error",
      pedantic: "error",
      suspicious: "error",
      perf: "error",
      style: "error",
    },
    rules: {
      "typescript/prefer-readonly-parameter-types": "off",
      "typescript/consistent-return": "off",
      "oxc/no-map-spread": "off",
      "import/no-unassigned-import": ["error", { allow: ["**/*.css", "core-js/**"] }],
      "eslint/one-var": ["error", "never"],
      "eslint/no-duplicate-imports": ["error", { allowSeparateTypeImports: true }],
      "eslint/curly": ["error", "all"],
      "typescript/consistent-type-definitions": ["error", "type"],
      "unicorn/filename-case": ["error", { cases: { camelCase: true, pascalCase: true } }],
      "vitest/consistent-test-it": ["error", { fn: "test", withinDescribe: "test" }],
      "vitest/valid-expect": ["error", { maxArgs: 2 }],
      "typescript/no-explicit-any": "error",
      "typescript/no-non-null-assertion": "error",
      "typescript/no-non-null-asserted-nullish-coalescing": "error",
      "typescript/no-invalid-void-type": "error",
      "typescript/no-empty-object-type": "error",
      "typescript/no-namespace": "error",
      "typescript/use-unknown-in-catch-callback-variable": "error",
      "typescript/no-import-type-side-effects": "error",
      "typescript/prefer-optional-chain": "error",
      "typescript/no-unnecessary-condition": "error",
      "typescript/no-unsafe-enum-assignment": "error",
      "typescript/no-require-imports": "error",
      "typescript/prefer-literal-enum-member": "error",
      "eslint/no-var": "error",
      "eslint/no-sequences": "error",
      "eslint/no-regex-spaces": "error",
      "eslint/no-empty": ["error", { allowEmptyCatch: true }],
      "eslint/no-empty-function": "error",
      "eslint/no-param-reassign": "error",
      "eslint/no-useless-assignment": "error",
      "eslint/no-console": ["error", { allow: ["warn", "error"] }],
      "eslint/no-alert": "error",
      "eslint/no-restricted-imports": [
        "error",
        {
          paths: [fakerRoot],
          patterns: [
            {
              group: ["#lib/server/**", "**/server/**", "./server/**"],
              allowTypeImports: false,
              message: "Client code must not import from server/, not even types. Use a DTO type.",
            },
          ],
        },
      ],
      "eslint/no-restricted-globals": [
        "error",
        {
          name: "Temporal",
          message: "Browsers below the floor lack Temporal; only server code uses it (ADR-0045).",
        },
      ],
      "eslint/no-restricted-properties": [
        "error",
        ...["allKeyed", "allSettledKeyed"].map((property) => ({
          object: "Promise",
          property,
          message: "Browsers below the floor lack it; only server code uses it.",
        })),
      ],
      "promise/no-return-in-finally": "error",
      "unicorn/prefer-node-protocol": "error",
      "unicorn/prefer-number-properties": "error",
      "unicorn/no-process-exit": "error",
      "unicorn/no-useless-error-capture-stack-trace": "error",
      "unicorn/prefer-modern-math-apis": "error",
      "oxc/bad-bitwise-operator": "error",
      "oxc/no-const-enum": "error",
      "oxc/no-barrel-file": "error",
      "import/no-cycle": "error",
      "import/no-commonjs": "error",
      "eslint/func-style": ["error", "declaration", { allowArrowFunctions: true }],
      "eslint/id-length": [
        "error",
        { exceptions: ["a", "b", "v", "_", "K", "R", "S", "T"], properties: "never" },
      ],
      "eslint/init-declarations": "off",
      "eslint/max-params": ["error", { max: 4 }],
      "import/max-dependencies": "off",
      "eslint/max-statements": ["error", { max: 20 }],
      "eslint/no-magic-numbers": "off",
      "eslint/no-ternary": "off",
      "eslint/sort-imports": "off",
      "eslint/sort-keys": "off",
      "import/exports-last": "off",
      "import/group-exports": "off",
      "import/no-named-export": "off",
      "import/no-namespace": "off",
      "import/no-nodejs-modules": "off",
      "import/prefer-default-export": "off",
      "unicorn/max-nested-calls": ["error", { max: 4 }],
      "unicorn/no-await-expression-member": "off",
      "unicorn/no-null": "off",
      "vitest/max-expects": ["error", { max: 10 }],
      "vitest/no-hooks": "off",
      "vitest/no-importing-vitest-globals": "off",
      "vitest/prefer-importing-vitest-globals": "off",
      "vitest/prefer-describe-function-title": "off",
      "vitest/prefer-expect-assertions": "off",
      "vitest/prefer-expect-resolves": "off",
      "vitest/prefer-to-be-falsy": "off",
      "vitest/prefer-to-be-truthy": "off",
      "vitest/require-hook": "off",
    },
    overrides: [
      {
        files: ["**/*.test.ts"],
        rules: {
          "eslint/max-lines-per-function": "off",
          "eslint/no-await-in-loop": "off",
          "typescript/no-unsafe-type-assertion": "off",
          "vitest/no-standalone-expect": [
            "error",
            { additionalTestBlockFunctions: ["test", "test.for"] },
          ],
        },
      },
      {
        files: ["src/lib/testing/**", "**/*.stories.svelte"],
        rules: { "eslint/max-lines-per-function": "off" },
      },
      {
        files: ["src/app.d.ts"],
        rules: { "typescript/consistent-type-definitions": "off" },
      },
      {
        files: [
          "src/**/server/**",
          "src/**/*.server.ts",
          "src/**/*.server.test.ts",
          "src/routes/**/+server.ts",
        ],
        rules: {
          "eslint/no-restricted-imports": ["error", { paths: [fakerRoot] }],
          "eslint/no-restricted-globals": "off",
          "eslint/no-restricted-properties": "off",
        },
      },
    ],
    ignorePatterns: [
      "build/**",
      ".svelte-kit/**",
      "storybook-static/**",
      ".intlayer/**",
      ".claude/skills/prisma-8/**",
      "prisma/contract.*",
      "prisma/migrations/**",
    ],
    options: {
      typeAware: true,
      typeCheck: true,
      denyWarnings: true,
      reportUnusedDisableDirectives: "error",
    },
  },
  test: {
    silent: "passed-only",
    projects: [
      {
        plugins: [storybookTest({ configDir: join(import.meta.dirname, ".storybook") })],
        test: {
          name: "storybook",
          isolate: false,
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
});
