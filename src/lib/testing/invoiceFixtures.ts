import { faker } from "@faker-js/faker/locale/en";

import { invoiceSchema, shareLineSchema } from "#lib/finance/invoice.types.js";
import type { Invoice, ShareLine } from "#lib/finance/invoice.types.js";

import { buildGigChoice, buildPerson, buildReceipt } from "./financeFixtures";

export const buildShareLine = (overrides: Partial<ShareLine> = {}): ShareLine =>
  shareLineSchema.parse({
    id: faker.string.uuid(),
    person: buildPerson(),
    amount: faker.number.float({ min: 1, max: 400, fractionDigits: 2 }),
    scope: { kind: "gig", gig: buildGigChoice() },
    invoiceId: null,
    paidAt: null,
    ...overrides,
  });

export const buildInvoice = (overrides: Partial<Invoice> = {}): Invoice =>
  invoiceSchema.parse({
    id: faker.string.uuid(),
    person: buildPerson(),
    createdAt: faker.date.recent(),
    file: {
      ...buildReceipt(`${faker.system.fileName({ extensionCount: 0 })}.pdf`),
      mimeType: "application/pdf",
    },
    filedAt: null,
    bookedAt: null,
    settledAt: null,
    shares: [buildShareLine(), buildShareLine()],
    ...overrides,
  });
