import { z } from "zod";

import { jsonList, oneOf, required } from "#lib/forms.js";
import { checklistChecks, dueUnits } from "#lib/labels.js";

import { dueToOffset } from "./checklist";

const needsAmount = new Set(["weeksBefore", "daysBefore", "daysAfter", "weeksAfter"]);

const templateItemInputSchema = z
  .object({
    label: required("Aufgabe fehlt"),
    amount: z.number().int("Ganze Zahl angeben").min(0, "Darf nicht negativ sein").nullable(),
    unit: oneOf(dueUnits),
    check: oneOf(checklistChecks).nullable(),
  })
  .refine(({ amount, unit }) => amount !== null || !needsAmount.has(unit), "Anzahl fehlt")
  .transform(({ label, amount, unit, check }) => ({
    label,
    dueOffsetDays: dueToOffset(amount, unit),
    check,
  }));

export const checklistTemplateInputSchema = z.object({
  items: jsonList(templateItemInputSchema).refine((items) => {
    const checks = items.flatMap(({ check }) => (check === null ? [] : [check]));
    return new Set(checks).size === checks.length;
  }, "Jede Prüfung darf nur einmal vorkommen"),
});

export type ChecklistTemplateInput = z.output<typeof checklistTemplateInputSchema>;
