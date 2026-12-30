import type { LayoutParams, RouteId } from "$app/types";
import { isActionFailure, isHttpError, isRedirect } from "@sveltejs/kit";
import type { Cookies, ServerLoadEvent } from "@sveltejs/kit";

import type { BandRole } from "#lib/enums.js";
import type { UserId } from "#lib/ids.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import { duringRequest } from "#lib/testing/requestEvent.js";
import { storedRoles } from "#lib/user/roles.js";
import { createSession } from "#lib/user/server/session.service.js";

import { handle } from "../../hooks.server";
import { config } from "./config";
import { useDb } from "./context";
import { transaction } from "./db";
import type { Db } from "./db";
import { test as base } from "./testing";

type Params = LayoutParams<"/">;

type Target<Values extends Params, Route extends RouteId> = {
  route: Route;
  params: Values;
  as?: UserId;
  path?: string;
  search?: string;
  method?: string;
  headers?: Record<string, string>;
  form?: Record<string, string | File>;
};

export type Visit<R> = {
  status: number;
  reached: boolean;
  location: string | null;
  response?: Response;
  result?: R;
};

function pathOf(route: string, params: Params): string {
  const values = new Map(Object.entries(params));
  return route.replaceAll(/\[(?<name>\w+)\]/gu, (_, name: string) => {
    const value = values.get(name);
    if (value === undefined) {
      throw new Error(`Missing param ${name} for ${route}`);
    }
    return value;
  });
}

function unavailable(): never {
  throw new Error("Not available in unit tests");
}

const noTracing = {
  enabled: false,
  get root() {
    return unavailable();
  },
  get current() {
    return unavailable();
  },
};

function cookieJar(session: string | undefined): Cookies {
  const jar = new Map(session === undefined ? [] : [["session", session]]);
  return {
    get: (name) => jar.get(name),
    getAll: () => [...jar].map(([name, value]) => ({ name, value })),
    set: (name, value) => {
      jar.set(name, value);
    },
    delete: (name) => {
      jar.delete(name);
    },
    parse: unavailable,
    serialize: unavailable,
  };
}

function formData(fields: Record<string, string | File>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) {
    data.set(name, value);
  }
  return data;
}

function requestFor({ form, headers, method }: Target<Params, RouteId>, url: URL): Request {
  return new Request(url, {
    method: method ?? (form ? "POST" : "GET"),
    headers: { origin: url.origin, ...headers },
    body: form ? formData(form) : null,
  });
}

function eventFor<Values extends Params, Route extends RouteId>(
  target: Target<Values, Route>,
  session: string | undefined,
): ServerLoadEvent<Values, never, Route> {
  const { route, params, path = pathOf(route, params), search = "" } = target;
  const url = new URL(`${path}${search}`, config.origin);
  return {
    url,
    params,
    route: { id: route },
    request: requestFor(target, url),
    cookies: cookieJar(session),
    locals: { user: null, session: null, locale: "en" },
    fetch: Object.assign(unavailable, { preconnect: unavailable }),
    getClientAddress: () => "127.0.0.1",
    setHeaders: unavailable,
    platform: undefined,
    isDataRequest: false,
    isSubRequest: false,
    isRemoteRequest: false,
    parent: unavailable,
    depends: unavailable,
    untrack: (read) => read(),
    tracing: noTracing,
  };
}

function thrown(caught: unknown) {
  if (isRedirect(caught)) {
    return { status: caught.status, location: caught.location };
  }
  if (isHttpError(caught)) {
    return { status: caught.status, location: null };
  }
  throw caught;
}

function statusOf(result: unknown): number {
  return result instanceof Response || isActionFailure(result) ? result.status : 200;
}

export const test = base
  .extend("insertMember", ({ db, insertUser }) => async (...roles: BandRole[]) => {
    const user = await insertUser();
    await transaction(db, (tx) =>
      tx.orm.User.where({ id: user.id }).updateFirst({ roles: storedRoles(roles) }),
    );
    return user;
  })
  .extend("visit", async ({ db, root }, { onCleanup }) => {
    // Creates the settings row, which parallel first reads would each try to insert.
    await getSettings(db);
    const { dataDir } = config;
    useDb(db);
    config.dataDir = root;
    onCleanup(() => {
      useDb();
      config.dataDir = dataDir;
    });
    return visitor(db);
  });

function visitor(db: Db) {
  return async <Values extends Params, Route extends RouteId, R>(
    target: Target<Values, Route>,
    act: (event: ServerLoadEvent<Values, never, Route>) => R | Promise<R>,
  ): Promise<Visit<R>> => {
    const session = target.as === undefined ? undefined : await createSession(db, target.as);
    const event = eventFor(target, session?.token);
    const seen: { reached: boolean; result?: R } = { reached: false };
    const resolve = async () => {
      seen.reached = true;
      const result = await act(event);
      seen.result = result;
      return result instanceof Response ? result : new Response(null, { status: statusOf(result) });
    };
    try {
      const response = await duringRequest(event, () => handle({ event, resolve }));
      const { status, headers } = response;
      return { ...seen, status, location: headers.get("location"), response };
    } catch (error) {
      return { ...seen, ...thrown(error) };
    }
  };
}
