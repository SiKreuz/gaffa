import { plugin } from "bun";
import { compileModule } from "svelte/compiler";

import { variables } from "../src/env";
import { getRequestEvent } from "../src/lib/testing/requestEvent";

const transpiler = new Bun.Transpiler({ loader: "ts", target: "bun" });

function resolve(route: string, params: Record<string, string> = {}): string {
  return route.replaceAll(/\[(?<name>\w+)\]/gu, (_, name: string) => {
    const value = params[name];
    if (value === undefined || value === "" || value.startsWith("/") || value.endsWith("/")) {
      throw new Error(`Invalid param ${name} for ${route}`);
    }
    return value;
  });
}

function unavailable(name: string) {
  return () => {
    throw new Error(`${name} is not available in unit tests`);
  };
}

// The fallbacks, never process.env: Bun loads the developer's .env on its own.
async function fallback(name: string, { schema }: (typeof variables)["DATA_DIR"]) {
  // oxlint-disable-next-line unicorn/no-useless-undefined -- validate() requires its argument
  const result = await schema["~standard"].validate(undefined);
  if (result.issues) {
    throw new Error(`${name} has no fallback`);
  }
  return [name, result.value] as const;
}

const env = Object.fromEntries(
  await Promise.all(Object.entries(variables).map(([name, variable]) => fallback(name, variable))),
);

// Nothing can be created or reached there: tests never touch the real database or public services.
const isolated = {
  DATA_DIR: "/dev/null/gaffa",
  GEOCODER_URL: "http://geocoder.invalid",
  ROUTER_URL: "http://router.invalid",
};

plugin({
  name: "sveltekit",
  setup(build) {
    build.module("$app/paths", () => ({ loader: "object", exports: { resolve } }));
    build.module("$app/env/private", () => ({
      loader: "object",
      exports: { ...env, ...isolated },
    }));
    build.module("$app/server", () => ({
      loader: "object",
      exports: { getRequestEvent },
    }));
    build.module("$app/forms", () => ({
      loader: "object",
      exports: { deserialize: unavailable("deserialize"), enhance: unavailable("enhance") },
    }));
    build.onLoad({ filter: /\.svelte\.ts$/u }, async ({ path }) => {
      const source = transpiler.transformSync(await Bun.file(path).text());
      const { js } = compileModule(source, { filename: path, generate: "server" });
      return { contents: js.code, loader: "js" };
    });
  },
});
