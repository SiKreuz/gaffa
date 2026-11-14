import type { DisplayStatus, GigStatus, InvoiceStatus } from "#lib/enums.js";

export type StatusOfGig = { status: GigStatus; date: string; invoiceStatus: InvoiceStatus };

export function displayStatus(gig: StatusOfGig, today: string): DisplayStatus {
  if (gig.status !== "confirmed" || gig.date >= today) {
    return gig.status;
  }
  return gig.invoiceStatus === "paid" ? "settled" : "played";
}

const transitions: Record<GigStatus, readonly GigStatus[]> = {
  pending: ["confirmed", "declined"],
  confirmed: ["cancelled"],
  declined: ["pending"],
  cancelled: ["confirmed"],
};

const reopened: Partial<Record<GigStatus, GigStatus>> = {
  declined: "pending",
  cancelled: "confirmed",
};

export function canChange(from: GigStatus, to: GigStatus): boolean {
  return transitions[from].includes(to);
}

export function reopenedStatus(status: GigStatus): GigStatus | undefined {
  return reopened[status];
}

export function isClosed(status: GigStatus): boolean {
  return reopenedStatus(status) !== undefined;
}

export function canCancel(gig: Pick<StatusOfGig, "status" | "date">, today: string): boolean {
  return gig.status === "confirmed" && gig.date >= today;
}
