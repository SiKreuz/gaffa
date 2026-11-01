import { z } from "zod";

import { checkbox, jsonList, oneOf, required } from "#lib/forms.js";
import { checklistChecks, checklistQuickDues, dueUnits } from "#lib/labels.js";

import { dueToOffset, hasAmount, quickDueOffsets } from "./checklist";
import type { Due } from "./checklist";

const dueFields = {
  label: required("Aufgabe fehlt"),
  amount: z.number().int("Ganze Zahl angeben").min(0, "Darf nicht negativ sein").nullable(),
  unit: oneOf(dueUnits),
};

const amountGiven = ({ amount, unit }: Due) => amount !== null || !hasAmount(unit);

const templateItemInputSchema = z
  .object({ ...dueFields, check: oneOf(checklistChecks).nullable() })
  .refine(amountGiven, "Anzahl fehlt")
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

const checklistItemEditSchema = z
  .object({ id: z.uuid("Ungültige Aufgabe"), ...dueFields })
  .refine(amountGiven, "Anzahl fehlt")
  .transform(({ id, label, amount, unit }) => ({
    id,
    label,
    dueOffsetDays: dueToOffset(amount, unit),
  }));

export const checklistInputSchema = z.object({ items: jsonList(checklistItemEditSchema) });

export type ChecklistInput = z.output<typeof checklistInputSchema>;

export const checklistItemInputSchema = z
  .object({ label: required("Bitte eine Aufgabe angeben"), due: oneOf(checklistQuickDues) })
  .transform(({ label, due }) => ({
    label,
    dueOffsetDays: quickDueOffsets[due],
  }));

export type ChecklistItemInput = z.output<typeof checklistItemInputSchema>;

export const toggleChecklistItemInputSchema = z.object({ done: checkbox });
