import { runtimeError } from "@prisma/orm-sqlite/components/runtime";
import type { SqlMiddleware } from "@prisma/orm-sqlite/family-runtime";
import {
  AndExpr,
  BinaryExpr,
  ColumnRef,
  JoinAst,
  NullCheckExpr,
  ParamRef,
  UpdateAst,
} from "@prisma/orm-sqlite/relational-core/ast";
import type {
  AnyExpression,
  AnyFromSource,
  DeleteAst,
  SelectAst,
  TableSource,
} from "@prisma/orm-sqlite/relational-core/ast";
import { z } from "zod";

import { now } from "./clock";

type Draft = Parameters<NonNullable<SqlMiddleware["beforeCompile"]>>[0];

type TableNames = ReadonlySet<string>;

const stampColumn = "deleted_at";
const stampCodec = "sqlite/datetime-temporal@1";

const tableSchema = z.object({ columns: z.record(z.string(), z.unknown()) });
const entriesSchema = z.object({ table: z.record(z.string(), tableSchema).default({}) });
const namespaceSchema = z.object({ entries: entriesSchema });
const storageSchema = z.object({ namespaces: z.record(z.string(), namespaceSchema) });
const stampSchema = z.object({ nullable: z.literal(true), codecId: z.literal(stampCodec) });

function stampedTables(storage: unknown): TableNames {
  const { namespaces } = storageSchema.parse(storage);
  const tables = Object.values(namespaces).flatMap(({ entries }) => Object.entries(entries.table));
  return new Set(
    tables
      .filter(([, { columns }]) => stampSchema.safeParse(columns[stampColumn]).success)
      .map(([name]) => name),
  );
}

function isStamped(source: AnyFromSource, tables: TableNames): source is TableSource {
  return source.kind === "table-source" && tables.has(source.name);
}

function onlyLive(condition: AnyExpression | undefined, table: TableSource): AnyExpression {
  const stamp = ColumnRef.of(table.alias ?? table.name, stampColumn);
  const isLive = NullCheckExpr.isNull(stamp);
  return condition === undefined ? isLive : AndExpr.of([condition, isLive]);
}

function unlessAsked(condition: AnyExpression | undefined, table: TableSource): AnyExpression {
  const name = table.alias ?? table.name;
  const asksForStamp = condition
    ?.collectColumnRefs()
    .some((ref) => ref.table === name && ref.column === stampColumn);
  return condition !== undefined && asksForStamp === true ? condition : onlyLive(condition, table);
}

function liveJoin(join: JoinAst, tables: TableNames): JoinAst {
  const { joinType, source, on, lateral } = join;
  if (!isStamped(source, tables)) {
    return join;
  }
  const condition = on.kind === "eq-col-join-on" ? BinaryExpr.eq(on.left, on.right) : on;
  return new JoinAst(joinType, source, unlessAsked(condition, source), lateral);
}

function liveSelect(select: SelectAst, tables: TableNames): SelectAst {
  const { from, joins, where } = select;
  const joined = joins ? select.withJoins(joins.map((join) => liveJoin(join, tables))) : select;
  return from && isStamped(from, tables) ? joined.withWhere(unlessAsked(where, from)) : joined;
}

function stampInstead({ table, where, returning }: DeleteAst, at: Temporal.Instant): UpdateAst {
  if (where === undefined) {
    throw runtimeError(
      "LINT.DELETE_WITHOUT_WHERE",
      "DELETE without WHERE would soft-delete every row",
      { table: table.name },
    );
  }
  const stamp = ParamRef.of(at, { codec: { codecId: stampCodec } });
  return new UpdateAst(table, { [stampColumn]: stamp }, onlyLive(where, table), returning);
}

function rewritten(ast: Draft["ast"], tables: TableNames, clock: () => Temporal.Instant) {
  if (ast.kind === "select") {
    return ast.rewrite({ select: (select) => liveSelect(select, tables) });
  }
  if (ast.kind === "update" && tables.has(ast.table.name)) {
    return ast.withWhere(unlessAsked(ast.where, ast.table));
  }
  return ast.kind === "delete" && tables.has(ast.table.name) ? stampInstead(ast, clock()) : ast;
}

export function softDeleteMiddleware(
  contract: Readonly<{ storage: unknown }>,
  clock: () => Temporal.Instant = now,
): SqlMiddleware {
  const tables = stampedTables(contract.storage);
  return {
    familyId: "sql",
    name: "soft-delete",
    beforeCompile: (draft) => {
      const ast = rewritten(draft.ast, tables, clock);
      return Promise.resolve(ast === draft.ast ? undefined : { ...draft, ast });
    },
  };
}
