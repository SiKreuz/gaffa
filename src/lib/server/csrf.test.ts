import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { isCrossSiteForm } from "./csrf";

const self = `https://${faker.internet.domainName()}`;
const foreign = `https://${faker.internet.domainName()}.example`;

type Case = {
  name: string;
  method: string;
  path: string;
  type?: string;
  origin?: string;
  refused: boolean;
};

const cases: Case[] = [
  { name: "a foreign form post", method: "POST", path: "/gigs", origin: foreign, refused: true },
  { name: "a form post without origin", method: "POST", path: "/venues", refused: true },
  {
    name: "a same-origin form post",
    method: "POST",
    path: "/venues",
    origin: self,
    refused: false,
  },
  {
    name: "a foreign multipart upload",
    method: "POST",
    path: "/settings",
    type: "multipart/form-data; boundary=x",
    origin: foreign,
    refused: true,
  },
  {
    name: "a foreign text/plain post",
    method: "PUT",
    path: "/tasks",
    type: "text/plain",
    origin: foreign,
    refused: true,
  },
  {
    name: "a foreign post without content type",
    method: "DELETE",
    path: "/tasks",
    type: "",
    origin: foreign,
    refused: true,
  },
  {
    name: "a foreign JSON post",
    method: "POST",
    path: "/mcp",
    type: "application/json",
    origin: foreign,
    refused: false,
  },
  { name: "a foreign GET", method: "GET", path: "/gigs", origin: foreign, refused: false },
  { name: "a token request without origin", method: "POST", path: "/oauth/token", refused: false },
  {
    name: "a foreign token request",
    method: "POST",
    path: "/oauth/token",
    origin: foreign,
    refused: false,
  },
  { name: "a revoke request", method: "POST", path: "/oauth/revoke", refused: false },
  {
    name: "an upload without type",
    method: "PUT",
    path: "/mcp/uploads/abc",
    type: "",
    refused: false,
  },
  { name: "a PUT elsewhere", method: "PUT", path: "/mcp/other", type: "", refused: true },
  {
    name: "a foreign consent post",
    method: "POST",
    path: "/oauth/authorize",
    origin: foreign,
    refused: true,
  },
];

function request({ method, type, origin }: Case): Request {
  const headers = new Headers();
  const contentType = type ?? "application/x-www-form-urlencoded";
  if (contentType !== "") {
    headers.set("content-type", contentType);
  }
  if (origin !== undefined) {
    headers.set("origin", origin);
  }
  return new Request(`${self}/`, { method, headers });
}

describe("isCrossSiteForm", () => {
  test.for(cases)("judges $name", (item) => {
    const refused = isCrossSiteForm(request(item), item.path, self);

    expect(refused).toBe(item.refused);
  });
});
