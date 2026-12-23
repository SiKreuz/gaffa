import type { SqlMiddleware } from "@prisma/orm-sqlite/family-runtime";
import {
  AndExpr,
  BinaryExpr,
  ColumnRef,
  DeleteAst,
  EqColJoinOn,
  JoinAst,
  NullCheckExpr,
  ProjectionItem,
  SelectAst,
  TableSource,
} from "@prisma/orm-sqlite/relational-core/ast";
import { assert, describe, expect, test } from "vitest";

import contract from "../../../prisma/contract.json" with { type: "json" };
import { softDeleteMiddleware } from "./softDelete";

type Rewrite = NonNullable<SqlMiddleware["beforeCompile"]>;
type Draft = Parameters<Rewrite>[0];
type Context = Parameters<Rewrite>[1];

const users = TableSource.named("users");
const userId = ColumnRef.of("users", "id");

async function rewrite(ast: Draft["ast"]) {
  const middleware = softDeleteMiddleware(contract);
  const draft = await middleware.beforeCompile?.({ ast, meta: {} } as Draft, {} as Context);
  return draft?.ast;
}

describe("soft delete statements", () => {
  test("joins only live rows and keeps the rest of the join", async () => {
    const host = TableSource.named("users", "host");
    const [gigHost, hostId] = [ColumnRef.of("gigs", "host_id"), ColumnRef.of("host", "id")];
    const join = JoinAst.left(host, EqColJoinOn.of(gigHost, hostId), true);

    const ast = await rewrite(SelectAst.from(TableSource.named("gigs")).withJoins([join]));

    assert(ast?.kind === "select");
    const isLive = NullCheckExpr.isNull(ColumnRef.of("host", "deleted_at"));
    const on = AndExpr.of([BinaryExpr.eq(gigHost, hostId), isLive]);

    expect(ast.joins).toStrictEqual([JoinAst.left(host, on, true)]);
    expect(ast.where).toBeUndefined();
  });

  test("returns the asked columns of a row it stamps", async () => {
    const returning = [ProjectionItem.of("id", userId)];
    const isLive = NullCheckExpr.isNull(ColumnRef.of("users", "id"));

    const ast = await rewrite(DeleteAst.from(users).withWhere(isLive).withReturning(returning));

    assert(ast?.kind === "update");

    expect(ast.returning).toStrictEqual(returning);
  });

  test("refuses to delete every row", async () => {
    await expect(rewrite(DeleteAst.from(users))).rejects.toThrow("soft-delete every row");
  });
});
