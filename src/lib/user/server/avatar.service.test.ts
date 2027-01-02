import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { avatarFolder, filePath } from "#lib/attachment/server/attachmentStore.js";
import type { UserId } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { openAvatar, syncAvatar } from "./avatar.service";
import { deleteUser } from "./leaving.service";
import { getUser, listMembers } from "./user.service";

const issuer = "https://id.example.com";
const picture = `${issuer}/api/users/${faker.string.uuid()}/profile-picture.png`;

function serving(body: BodyInit, type = "image/png", status = 200, headers = {}) {
  const requested: string[] = [];
  const inits: RequestInit[] = [];
  const fetch = (url: URL, init: RequestInit) => {
    requested.push(url.href);
    inits.push(init);
    return Promise.resolve(
      new Response(body, { status, headers: { "Content-Type": type, ...headers } }),
    );
  };
  return { fetch, requested, inits };
}

const source = (root: string, fetch: ReturnType<typeof serving>["fetch"]) => ({
  dataDir: root,
  issuer,
  fetch,
});

const storedText = (root: string, id: UserId) => Bun.file(filePath(root, avatarFolder, id)).text();

describe("avatars", () => {
  test("stores the picture and versions it on the member", async ({ db, root, insertUser }) => {
    const user = await insertUser();
    const image = faker.string.alphanumeric(64);

    await syncAvatar(db, source(root, serving(image).fetch), user.id, picture);
    const [member] = await listMembers(db);

    expect(await storedText(root, user.id)).toBe(image);
    expect(member?.avatarVersion).toBeTypeOf("number");
  });

  test("versions the picture by when it changed", async ({ db, root, insertUser }) => {
    const user = await insertUser();
    const before = now().epochMilliseconds;

    await syncAvatar(db, source(root, serving("png").fetch), user.id, picture);
    const found = await getUser(db, user.id);

    expect(found?.avatarVersion).toBeGreaterThanOrEqual(before);
  });

  test("opens the stored picture with its type", async ({ db, root, insertUser }) => {
    const user = await insertUser();
    await syncAvatar(db, source(root, serving("webp", "image/webp").fetch), user.id, picture);

    const avatar = await openAvatar(db, root, user.id);

    assert(avatar);

    expect(avatar.type).toBe("image/webp");
    expect(await avatar.file.text()).toBe("webp");
  });

  test("opens nothing for a user without a picture", async ({ db, root, insertUser }) => {
    const user = await insertUser();

    const avatar = await openAvatar(db, root, user.id);

    expect(avatar).toBeUndefined();
  });

  test("removes the picture when the claim is empty", async ({ db, root, insertUser }) => {
    const user = await insertUser();
    await syncAvatar(db, source(root, serving("png").fetch), user.id, picture);

    await syncAvatar(db, source(root, serving("png").fetch), user.id, "");
    const [member] = await listMembers(db);

    expect(member?.avatarVersion).toBeNull();
    expect(await Bun.file(filePath(root, avatarFolder, user.id)).exists()).toBe(false);
  });

  test("never fetches a picture from another origin", async ({ db, root, insertUser }) => {
    const user = await insertUser();
    const { fetch, requested } = serving("png");

    const sync = syncAvatar(db, source(root, fetch), user.id, "https://evil.example/p.png");

    await expect(sync).rejects.toThrow("origin");
    expect(requested).toStrictEqual([]);
  });

  test("fetches without following redirects and with a timeout", async ({
    db,
    root,
    insertUser,
  }) => {
    const user = await insertUser();
    const { fetch, inits } = serving("png");

    await syncAvatar(db, source(root, fetch), user.id, picture);
    const [init] = inits;

    expect(init?.redirect).toBe("error");
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  test("accepts a type with parameters", async ({ db, root, insertUser }) => {
    const user = await insertUser();
    const served = serving("png", "image/png; charset=binary");

    await syncAvatar(db, source(root, served.fetch), user.id, picture);
    const avatar = await openAvatar(db, root, user.id);

    expect(avatar?.type).toBe("image/png");
  });

  test("keeps the version when the picture did not change", async ({ db, root, insertUser }) => {
    const user = await insertUser();
    await syncAvatar(db, source(root, serving("same").fetch), user.id, picture);
    const before = await getUser(db, user.id);

    await syncAvatar(db, source(root, serving("same").fetch), user.id, picture);
    const after = await getUser(db, user.id);

    expect(after?.avatarVersion).toBe(before?.avatarVersion);
  });

  test("leaves no staged file behind", async ({ db, root, insertUser }) => {
    const user = await insertUser();

    await syncAvatar(db, source(root, serving("png").fetch), user.id, picture);
    const staged = Bun.file(filePath(root, avatarFolder, `${user.id}-staged`));

    expect(await staged.exists()).toBe(false);
  });

  test("opens nothing for an id that is no user", async ({ db, root }) => {
    const avatar = await openAvatar(db, root, fakeId("user"));

    expect(avatar).toBeUndefined();
  });

  test("hides the picture of a deleted user", async ({ db, root, insertUser }) => {
    const admin = await insertUser();
    const user = await insertUser();
    await syncAvatar(db, source(root, serving("png").fetch), user.id, picture);

    await deleteUser(db, admin.id, user.id);
    const found = await getUser(db, user.id);
    const avatar = await openAvatar(db, root, user.id);

    expect(found?.avatarVersion).toBeNull();
    expect(avatar).toBeUndefined();
  });

  test("never fetches a picture that is no URL", async ({ db, root, insertUser }) => {
    const user = await insertUser();
    const { fetch, requested } = serving("png");

    const sync = syncAvatar(db, source(root, fetch), user.id, "not a url");

    await expect(sync).rejects.toThrow("origin");
    expect(requested).toStrictEqual([]);
  });

  test.for([
    ["a type that is no image", serving("<svg/>", "image/svg+xml")],
    ["a failed request", serving("png", "image/png", 404)],
    ["a picture over 5 MB", serving(new Uint8Array(5 * 1024 * 1024 + 1))],
    [
      "a declared length over 5 MB",
      serving("png", "image/png", 200, { "Content-Length": String(5 * 1024 * 1024 + 1) }),
    ],
  ] as const)("keeps the old picture on %s", async ([, rejected], { db, root, insertUser }) => {
    const user = await insertUser();
    await syncAvatar(db, source(root, serving("old").fetch), user.id, picture);
    const before = await listMembers(db);

    const sync = syncAvatar(db, source(root, rejected.fetch), user.id, picture);

    await expect(sync).rejects.toThrow("avatar");
    expect(await storedText(root, user.id)).toBe("old");
    expect(await listMembers(db)).toStrictEqual(before);
  });
});
