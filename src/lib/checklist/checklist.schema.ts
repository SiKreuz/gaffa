import { z } from "zod";

import { checklistChecks, checklistQuickDues, dueUnits } from "#lib/enums.js";
import { checkbox, jsonList, oneOf, required, validationMessage } from "#lib/forms.js";
import { checklistItemIdSchema } from "#lib/ids.js";

import { dueToOffset, hasAmount, quickDueOffsets } from "./checklist";
import type { Due } from "./checklist";

const dueFields = {
  label: required("taskMissing"),
  amount: z
    .number()
    .int(validationMessage("wholeNumber"))
    .min(0, validationMessage("notNegative"))
    .max(1000, validationMessage("countTooLarge"))
    .nullable(),
  unit: oneOf(dueUnits),
};

const amountGiven = ({ amount, unit }: Due) => amount !== null || !hasAmount(unit);

const templateItemInputSchema = z
  .object({ ...dueFields, check: oneOf(checklistChecks).nullable() })
  .refine(amountGiven, validationMessage("countMissing"))
  .transform(({ label, amount, unit, check }) => ({
    label,
    dueOffsetDays: dueToOffset(amount, unit),
    check,
  }));

export const checklistTemplateInputSchema = z.object({
  items: jsonList(templateItemInputSchema).refine((items) => {
    const checks = items.flatMap(({ check }) => (check === null ? [] : [check]));
    return new Set(checks).size === checks.length;
  }, validationMessage("duplicateCheck")),
});

export type ChecklistTemplateInput = z.output<typeof checklistTemplateInputSchema>;

const checklistItemEditSchema = z
  .object({
    id: z.uuid(validationMessage("invalidTask")).pipe(checklistItemIdSchema),
    ...dueFields,
  })
  .refine(amountGiven, validationMessage("countMissing"))
  .transform(({ id, label, amount, unit }) => ({
    id,
    label,
    dueOffsetDays: dueToOffset(amount, unit),
  }));

export const checklistInputSchema = z.object({ items: jsonList(checklistItemEditSchema) });

export type ChecklistInput = z.output<typeof checklistInputSchema>;

export const checklistItemInputSchema = z
  .object({ label: required("taskRequired"), due: oneOf(checklistQuickDues) })
  .transform(({ label, due }) => ({
    label,
    dueOffsetDays: quickDueOffsets[due],
  }));

export type ChecklistItemInput = z.output<typeof checklistItemInputSchema>;

export const toggleChecklistItemInputSchema = z.object({ done: checkbox });

const taskGroupingSchema = z.enum(["due", "gig"]);

export type TaskGrouping = z.output<typeof taskGroupingSchema>;

export function taskGrouping(param: string | null): TaskGrouping {
  const result = taskGroupingSchema.safeParse(param);
  return result.success ? result.data : "due";
}
