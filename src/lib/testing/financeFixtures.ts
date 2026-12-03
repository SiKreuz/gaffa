import { faker } from "@faker-js/faker";

import {
  entryItemSchema,
  financeTaskSchema,
  ledgerEntrySchema,
  scopedEntrySchema,
  settlementSchema,
  shareItemSchema,
  shareSchema,
  tourGigBooksSchema,
} from "#lib/finance/finance.types.js";
import type {
  EntryItem,
  EntryScope,
  FinanceTask,
  LedgerEntry,
  ScopedEntry,
  Settlement,
  Share,
  ShareItem,
  TourGigBooks,
} from "#lib/finance/finance.types.js";
import { todoEntrySchema } from "#lib/finance/todo.types.js";
import type { TodoEntry, TodoTour } from "#lib/finance/todo.types.js";
import { gigChoiceSchema } from "#lib/gig/gig.types.js";
import type { GigChoice } from "#lib/gig/gig.types.js";
import { userIdSchema } from "#lib/ids.js";
import { tourSchema } from "#lib/tour/tour.types.js";
import type { Tour } from "#lib/tour/tour.types.js";

export const buildLedgerEntry = (overrides: Partial<LedgerEntry> = {}): LedgerEntry =>
  ledgerEntrySchema.parse({
    id: faker.string.uuid(),
    direction: "expense",
    category: "other",
    amount: faker.number.float({ min: 1, max: 500, fractionDigits: 2 }),
    date: faker.date.recent().toISOString().slice(0, 10),
    note: faker.lorem.words(3),
    heldBy: null,
    createdById: null,
    settledAt: null,
    filedAt: null,
    bookedAt: null,
    receipt: null,
    ...overrides,
  });

type Person = NonNullable<LedgerEntry["heldBy"]>;

export const buildPerson = (overrides: Partial<Person> = {}): Person => ({
  id: userIdSchema.parse(faker.string.uuid()),
  name: faker.person.firstName(),
  ...overrides,
});

export const buildReceipt = (name = `${faker.system.fileName({ extensionCount: 0 })}.jpg`) => ({
  name,
  mimeType: "image/jpeg",
  size: faker.number.int({ min: 10_000, max: 4_000_000 }),
});

export const buildGigChoice = (overrides: Partial<GigChoice> = {}): GigChoice =>
  gigChoiceSchema.parse({
    id: faker.string.uuid(),
    title: faker.music.songName(),
    date: faker.date.recent().toISOString().slice(0, 10),
    venue: { name: faker.company.name(), city: faker.location.city() },
    ...overrides,
  });

export const buildTour = (overrides: Partial<Tour> = {}): Tour =>
  tourSchema.parse({
    id: faker.string.uuid(),
    name: `${faker.word.adjective()} ${faker.date.future().getFullYear()}`,
    ...overrides,
  });

export const onGig = (gig: GigChoice = buildGigChoice()): EntryScope => ({ kind: "gig", gig });

export const onTour = (tour: Tour = buildTour()): EntryScope => ({ kind: "tour", tour });

export const onBand: EntryScope = { kind: "band" };

export const buildScopedEntry = (overrides: Partial<ScopedEntry> = {}): ScopedEntry =>
  scopedEntrySchema.parse({ ...buildLedgerEntry(), scope: onGig(), ...overrides });

export const buildTodoTour = (overrides: Partial<TodoTour> = {}): TodoTour => {
  const start = faker.date.recent().toISOString().slice(0, 10);
  return { ...buildTour(), start, end: start, ...overrides };
};

export const buildTodoEntry = (overrides: Partial<TodoEntry> = {}): TodoEntry =>
  todoEntrySchema.parse({ ...buildScopedEntry(), tour: null, ...overrides });

export const buildTourGigBooks = (overrides: Partial<TourGigBooks> = {}): TourGigBooks =>
  tourGigBooksSchema.parse({
    confirmed: true,
    ...buildGigChoice(),
    expected: { income: null, travel: null, support: null, rent: null },
    booked: [],
    engineerId: null,
    engineerShare: null,
    played: [],
    former: [],
    ...overrides,
  });

export const buildShare = (overrides: Partial<Share> = {}): Share =>
  shareSchema.parse({
    id: faker.string.uuid(),
    person: buildPerson(),
    amount: faker.number.float({ min: 0, max: 300, fractionDigits: 2 }),
    paidAt: null,
    ...overrides,
  });

export const buildShareItem = (overrides: Partial<ShareItem> = {}): ShareItem =>
  shareItemSchema.parse({
    kind: "share",
    id: faker.string.uuid(),
    person: buildPerson(),
    amount: faker.number.float({ min: 1, max: 300, fractionDigits: 2 }),
    scope: onGig(),
    paidAt: null,
    paidBy: null,
    ...overrides,
  });

export const buildEntryItem = (overrides: Partial<EntryItem> = {}): EntryItem =>
  entryItemSchema.parse({
    kind: "entry",
    id: faker.string.uuid(),
    direction: "expense",
    category: "travel",
    note: faker.lorem.words(2),
    person: buildPerson(),
    amount: faker.number.float({ min: 1, max: 300, fractionDigits: 2 }),
    scope: onGig(),
    paidAt: null,
    paidBy: null,
    ...overrides,
  });

export const buildSettlement = (overrides: Partial<Settlement> = {}): Settlement =>
  settlementSchema.parse({
    at: faker.date.recent(),
    by: faker.person.firstName(),
    bandCut: faker.number.float({ min: 0, max: 200, fractionDigits: 2 }),
    shares: [buildShare(), buildShare()],
    ...overrides,
  });

const taskOf = (task: Record<string, unknown>): FinanceTask =>
  financeTaskSchema.parse({ dueDate: null, level: "soon", gig: null, ...task });

export const buildSettleGigTask = (
  gig: Extract<FinanceTask, { kind: "settleGig" }>["gig"],
): FinanceTask => taskOf({ id: `settleGig:${gig.id}`, kind: "settleGig", gig });

export const buildSettleTourTask = (tour: Tour = buildTour()): FinanceTask =>
  taskOf({ id: `settleTour:${tour.id}`, kind: "settleTour", tour });

export const buildPayoutsTask = (people = 2): FinanceTask =>
  taskOf({ id: "payouts", kind: "payouts", people });
