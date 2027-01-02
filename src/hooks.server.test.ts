import { describe, expect } from "vitest";

import { connectedClient } from "#lib/server/oauthTesting.js";
import { test } from "#lib/server/routeTesting.js";
import { buildTechInput } from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { setUserLocale } from "#lib/user/server/user.service.js";

const page = () => "page";

const call = (token?: string) => ({
  route: "/mcp" as const,
  params: {},
  method: "POST",
  headers: {
    "content-type": "application/json",
    ...(token === undefined ? {} : { authorization: `Bearer ${token}` }),
  },
});

describe("request hook", () => {
  test("sends a stranger to the login and back to the page they wanted", async ({ visit }) => {
    const visited = await visit({ route: "/venues", params: {}, search: "?q=club" }, page);

    expect(visited).toMatchObject({
      status: 303,
      location: `/login?redirectTo=${encodeURIComponent("/venues?q=club")}`,
      reached: false,
    });
  });

  test("lets a stranger open the login", async ({ visit }) => {
    const visited = await visit({ route: "/login", params: {} }, page);

    expect(visited).toMatchObject({ status: 200, reached: true });
  });

  test("tells the page who is signed in", async ({ visit, insertMember }) => {
    const { id } = await insertMember();

    const visited = await visit({ route: "/", params: {}, as: id }, ({ locals }) => locals.user);

    expect(visited.result).toMatchObject({ id, roles: ["viewer"] });
  });

  test("answers in the language the member saved", async ({ db, visit, insertMember }) => {
    const { id } = await insertMember();
    await setUserLocale(db, id, "de");

    const visited = await visit({ route: "/", params: {}, as: id }, ({ locals }) => locals.locale);

    expect(visited.result).toBe("de");
  });

  test("refuses a page the member may not open", async ({ visit, insertMember }) => {
    const { id } = await insertMember("booking");

    const visited = await visit({ route: "/users", params: {}, as: id }, page);

    expect(visited).toMatchObject({ status: 403, reached: false });
  });

  test("refuses a form action the member may not use", async ({
    visit,
    insertMember,
    insertGig,
  }) => {
    const { id } = await insertMember();
    const gig = await insertGig();

    const visited = await visit(
      { route: "/gigs/[id]", params: { id: gig.id }, search: "?/basics", as: id, form: {} },
      page,
    );

    expect(visited).toMatchObject({ status: 403, reached: false });
  });

  test("shows a crew user only the gigs they mix", async ({ db, visit, insertCrew, insertGig }) => {
    const [mixed, other] = [await insertGig(), await insertGig({ status: "requested" })];
    const crew = await insertCrew();
    await updateTech(db, mixed.id, buildTechInput({ soundEngineers: [crew.id] }));

    const own = await visit({ route: "/gigs/[id]", params: { id: mixed.id }, as: crew.id }, page);
    const foreign = await visit(
      { route: "/gigs/[id]", params: { id: other.id }, as: crew.id },
      page,
    );

    expect(own).toMatchObject({ status: 200, reached: true });
    expect(foreign).toMatchObject({ status: 404, reached: false });
  });

  test("refuses a form posted from another site", async ({ visit, insertMember }) => {
    const { id } = await insertMember("admin");

    const visited = await visit(
      {
        route: "/venues",
        params: {},
        as: id,
        form: {},
        headers: { origin: "https://elsewhere.test" },
      },
      page,
    );

    expect(visited).toMatchObject({ status: 403, reached: false });
  });

  test("answers a malformed path with a bad request", async ({ visit, insertMember }) => {
    const { id } = await insertMember("admin");

    const visited = await visit({ route: "/venues", params: {}, path: "/%ZZ", as: id }, page);

    expect(visited).toMatchObject({ status: 400, reached: false });
  });
});

describe("request hook for Claude", () => {
  test("ignores the session cookie and asks for a token", async ({ visit, insertMember }) => {
    const { id } = await insertMember("admin");

    const visited = await visit({ ...call(), as: id }, page);

    expect(visited).toMatchObject({ status: 401, reached: false });
  });

  test("refuses a crew user's token", async ({ db, visit, insertCrew }) => {
    const crew = await insertCrew();
    const { tokens } = await connectedClient(db, crew.id);

    const visited = await visit(call(tokens.accessToken), page);

    expect(visited).toMatchObject({ status: 403, reached: false });
  });

  test("lets a connection make 120 calls a minute as its owner", async ({
    db,
    visit,
    insertMember,
  }) => {
    const { id } = await insertMember();
    const { tokens } = await connectedClient(db, id);
    const callAsOwner = () => visit(call(tokens.accessToken), ({ locals }) => locals.user?.id);

    const owners = new Set();
    for (let count = 0; count < 120; count += 1) {
      const { result } = await callAsOwner();
      owners.add(result);
    }
    const refused = await callAsOwner();

    expect([...owners]).toStrictEqual([id]);
    expect(refused).toMatchObject({ status: 429, reached: false });
  });
});
