import { z } from "zod";

export type AnswerReminderSchedule = { kind: "planned"; on: string } | { kind: "sent"; on: string };

const requestPlanSchema = z.object({ reminderDays: z.number().int().nullable() }).nullable();

export type RequestPlan = z.output<typeof requestPlanSchema>;
