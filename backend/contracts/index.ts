import { z } from "zod";
const paise = z.number().int().nonnegative();
export const Profile = z.object({
  age: z.number().int().min(18).max(100), income: paise, expenses: paise,
  commitments: paise, savings: paise, buffer: paise,
  riskComfort: z.enum(["low", "medium", "high"]),
});
export const Goal = z.object({
  name: z.string().trim().min(1).max(80), target: paise.positive(), saved: paise,
  targetDate: z.string().date(), priority: z.number().int().min(1),
});
export const PlanOption = z.object({
  label: z.string(), monthly: paise, months: z.number().int().positive(),
  why: z.string(), risks: z.array(z.string()), assumptions: z.array(z.string()),
});
// One or two options: never force a second plan.
export const Recommendation = z.object({
  goalId: z.string().uuid(), whatHappened: z.string(), whyItMatters: z.string(),
  options: z.array(PlanOption).min(1).max(2),
  status: z.enum(["pending", "approved", "rejected"]),
});
export type Profile = z.infer<typeof Profile>;
export type Goal = z.infer<typeof Goal>;
export type Recommendation = z.infer<typeof Recommendation>;
