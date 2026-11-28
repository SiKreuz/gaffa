import { z } from "zod";

import packageJson from "../package.json" with { type: "json" };

const manifestSchema = z.object({ version: z.string() });

function splitSpecifier(specifier: string): { name: string; version: string } {
  const at = specifier.lastIndexOf("@");
  return { name: specifier.slice(0, at), version: specifier.slice(at + 1) };
}

async function installedVersion(name: string): Promise<string> {
  const manifest = await Bun.file(`node_modules/${name}/package.json`).text();
  return manifestSchema.parse(JSON.parse(manifest)).version;
}

async function staleMessage(specifier: string): Promise<string | undefined> {
  const { name, version } = splitSpecifier(specifier);
  const installed = await installedVersion(name);
  return installed === version
    ? undefined
    : `${specifier} is patched, but ${name}@${installed} is installed`;
}

const messages = await Promise.all(
  Object.keys(packageJson.patchedDependencies).map((specifier) => staleMessage(specifier)),
);
const stale = messages.filter((message) => message !== undefined);

if (stale.length > 0) {
  console.error(
    [
      "Patches that no longer apply (Bun skips them silently):",
      ...stale.map((line) => `  ${line}`),
    ].join("\n"),
  );
  process.exitCode = 1;
}
