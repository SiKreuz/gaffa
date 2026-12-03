import { describe, expect, test } from "vitest";

const endpoints = import.meta.glob<Record<string, unknown>>([
  "/src/routes/**/+server.ts",
  "/src/routes/.well-known/**/+server.ts",
]);

const routeOf = (file: string) =>
  file.slice("/src/routes".length).replace(/\/\+[^/]+$/u, "") || "/";

const endpointHelp =
  "Mutations are form actions, which get the origin check in hooks.server.ts. Only add a +server.ts endpoint when a form action can't work (feeds, health checks, the OIDC callback, file downloads), make it GET-only, and list it here. The OAuth and MCP endpoints take POST, the MCP upload links PUT, by design (ADR-0035).";

// Importing every route module cold takes seconds on a busy machine.
describe("endpoint methods", { timeout: 30_000 }, () => {
  test("serves only GET from endpoints", async () => {
    const methods = Object.fromEntries(
      await Promise.all(
        Object.entries(endpoints).map(
          async ([file, load]) => [routeOf(file), Object.keys(await load())] as const,
        ),
      ),
    );

    expect(methods, endpointHelp).toStrictEqual({
      "/addresses": ["GET"],
      "/auth/callback": ["GET"],
      "/branding/logo": ["GET"],
      "/calendar/[token].ics": ["GET"],
      "/favicon.svg": ["GET"],
      "/apple-touch-icon.png": ["GET"],
      "/healthz": ["GET"],
      "/gigs/[id]/files/[fileId]": ["GET"],
      "/venues/[id]/files/[fileId]": ["GET"],
      "/settings/band-documents/[id]": ["GET"],
      "/avatars/[id]": ["GET"],
      "/finances/invoices/[id]": ["GET"],
      "/finances/receipts/[id]": ["GET"],
      "/finances/[year].csv": ["GET"],
      "/finances/receipts.zip": ["GET"],
      "/.well-known/oauth-authorization-server": ["GET"],
      "/.well-known/oauth-protected-resource": ["GET"],
      "/.well-known/oauth-protected-resource/mcp": ["GET"],
      "/mcp": ["POST"],
      "/mcp/uploads/[token]": ["PUT"],
      "/oauth/register": ["POST"],
      "/oauth/token": ["POST"],
      "/oauth/revoke": ["POST"],
    });
  });
});
