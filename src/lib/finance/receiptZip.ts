import { getIntlayer } from "intlayer";

import type { LedgerCategory } from "#lib/enums.js";
import type { GigChoice } from "#lib/gig/gig.types.js";
import type { Locale } from "#lib/i18n/locale.js";

import { applies, checkKinds, stampOf } from "./checks";
import type { CheckKind } from "./checks";
import { gigPlace } from "./finance";
import type { ZipGroup } from "./receiptZip.schema";
import type { TodoGroup, TodoSection } from "./todo";
import type { TodoEntry } from "./todo.types";
import { csvDocument, germanAmount, germanDate } from "./yearCsv";

const columns = [
  "date",
  "name",
  "category",
  "note",
  "person",
  "income",
  "costs",
  "paid",
  ...checkKinds,
  "receipt",
] as const;

type Labels = {
  overview: string;
  columns: Record<(typeof columns)[number], string>;
  categories: Record<LedgerCategory, string>;
  bandAccount: string;
  band: string;
  gig: string;
  tour: string;
  tourGeneral: string;
  ways: { outOfPocket: string; cash: string };
  yes: string;
  no: string;
  notNeeded: string;
  missing: string;
};

function labelsOf(locale: Locale): Labels {
  return getIntlayer("receiptZip", locale);
}

export type PlannedReceipt = { entry: TodoEntry; path: string | null };

export type ReceiptPlan = { name: string; overview: string; items: PlannedReceipt[] };

export function findGroup(groups: readonly TodoGroup[], wanted: ZipGroup): TodoGroup | undefined {
  return groups.find((group) => {
    if (group.kind === "tour") {
      return wanted.kind === "tour" && group.tour.id === wanted.tourId;
    }
    if (group.kind === "gig") {
      return wanted.kind === "gig" && group.gig.id === wanted.gigId;
    }
    return wanted.kind === "month" && group.month === wanted.month;
  });
}

const umlauts: Record<string, string> = {
  ä: "ae",
  ö: "oe",
  ü: "ue",
  Ä: "Ae",
  Ö: "Oe",
  Ü: "Ue",
  ß: "ss",
  ẞ: "SS",
};

function asciiSlug(text: string): string {
  return text
    .replaceAll(/[äöüÄÖÜßẞ]/gu, (char) => umlauts[char] ?? char)
    .normalize("NFKD")
    .replaceAll(/\p{M}/gu, "")
    .replaceAll(/[^A-Za-z0-9]+/gu, "-")
    .slice(0, 40)
    .replaceAll(/^-+|-+$/gu, "");
}

function shortPlace(gig: GigChoice): string {
  const city = gig.venue?.city ?? "";
  return city === "" ? gig.title : city;
}

function extensionOf({ name }: NonNullable<TodoEntry["receipt"]>): string {
  const dot = name.lastIndexOf(".");
  const extension = dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
  return /^[a-z0-9]{1,5}$/u.test(extension) ? extension : "";
}

function placeOf(entry: TodoEntry, labels: Labels): string {
  if (entry.scope.kind === "gig") {
    return shortPlace(entry.scope.gig);
  }
  return entry.scope.kind === "tour" ? entry.scope.tour.name : labels.band;
}

function receiptName(entry: TodoEntry, labels: Labels): string {
  const parts = [
    entry.date.replaceAll(/[^0-9-]/gu, ""),
    asciiSlug(placeOf(entry, labels)),
    asciiSlug(labels.categories[entry.category]),
    asciiSlug(entry.heldBy?.name ?? labels.bandAccount),
    germanAmount(entry.amount),
  ];
  return parts.filter(Boolean).join("_");
}

function folderNames(group: TodoGroup, labels: Labels): Map<TodoSection, string> {
  if (group.kind !== "tour") {
    return new Map(group.sections.map((section) => [section, ""]));
  }
  const gigSections = group.sections.filter((section) => section.gig !== null);
  return new Map(
    group.sections.map((section) => {
      const number = String(gigSections.indexOf(section) + 1).padStart(2, "0");
      const name = section.gig === null ? labels.tourGeneral : shortPlace(section.gig);
      return [section, `${number}_${asciiSlug(name)}/`];
    }),
  );
}

function uniquePath(taken: Set<string>, folder: string, name: string, extension: string): string {
  const suffix = extension === "" ? "" : `.${extension}`;
  let path = `${folder}${name}${suffix}`;
  for (let count = 2; taken.has(path.toLowerCase()); count += 1) {
    path = `${folder}${name}_${count}${suffix}`;
  }
  taken.add(path.toLowerCase());
  return path;
}

function fileSlug(text: string, fallback: string): string {
  return (asciiSlug(text) || asciiSlug(fallback)).toLowerCase();
}

function zipName(group: TodoGroup, labels: Labels): string {
  if (group.kind === "tour") {
    return `${fileSlug(group.tour.name, labels.tour)}.zip`;
  }
  if (group.kind === "gig") {
    return `${group.gig.date}_${fileSlug(gigPlace(group.gig), labels.gig)}.zip`;
  }
  return `${fileSlug(labels.band, "")}-${group.month}.zip`;
}

export function receiptPlan(group: TodoGroup, locale: Locale): ReceiptPlan {
  const labels = labelsOf(locale);
  const folders = folderNames(group, labels);
  const taken = new Set<string>();
  const items = group.sections.flatMap((section) =>
    section.entries.map((entry) => ({
      entry,
      path:
        entry.receipt === null
          ? null
          : uniquePath(
              taken,
              folders.get(section) ?? "",
              receiptName(entry, labels),
              extensionOf(entry.receipt),
            ),
    })),
  );
  return { name: zipName(group, labels), overview: labels.overview, items };
}

function nameOf(entry: TodoEntry, labels: Labels): string {
  if (entry.scope.kind === "gig") {
    return gigPlace(entry.scope.gig);
  }
  return entry.scope.kind === "tour" ? entry.scope.tour.name : labels.band;
}

function wayOf(entry: TodoEntry, labels: Labels): string {
  if (entry.heldBy === null) {
    return labels.bandAccount;
  }
  return entry.direction === "expense" ? labels.ways.outOfPocket : labels.ways.cash;
}

function checkCell(entry: TodoEntry, check: CheckKind, labels: Labels): string {
  if (!applies(entry, check)) {
    return labels.notNeeded;
  }
  return stampOf(entry, check) === null ? labels.no : labels.yes;
}

function lineCells({ entry, path }: PlannedReceipt, labels: Labels): string[] {
  return [
    germanDate(entry.date),
    nameOf(entry, labels),
    labels.categories[entry.category],
    entry.note,
    entry.heldBy?.name ?? labels.bandAccount,
    entry.direction === "income" ? germanAmount(entry.amount) : "",
    entry.direction === "expense" ? germanAmount(entry.amount) : "",
    wayOf(entry, labels),
    ...checkKinds.map((check) => checkCell(entry, check, labels)),
    path ?? labels.missing,
  ];
}

export function overviewCsv(items: readonly PlannedReceipt[], locale: Locale): string {
  const labels = labelsOf(locale);
  return csvDocument([
    columns.map((column) => labels.columns[column]),
    ...items.map((item) => lineCells(item, labels)),
  ]);
}

function queryOf(group: TodoGroup): Record<string, string> {
  if (group.kind === "tour") {
    return { tourId: group.tour.id };
  }
  return group.kind === "gig" ? { gigId: group.gig.id } : { month: group.month };
}

export function zipSearch(group: TodoGroup): string {
  return new URLSearchParams(queryOf(group)).toString();
}
