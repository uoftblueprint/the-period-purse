import { z } from "zod";

/**
 * Options the user can pick from to track (flow is tracked by default so isn't here).
 */
export const SYMPTOM_PREFERENCES = [
  "sleep",
  "mood",
  "cramps",
  "exercise",
  "ovulation",
] as const;
export type SymptomPreference = (typeof SYMPTOM_PREFERENCES)[number];

/**
 * All the fields stored under Settings.
 * Each should be able to fail independently without impacting the others.
 */
export const SettingsSchema = z.object({
  /**
   * True once Onboarding completes, cleared by "Delete my data."
   */
  setupDone: z.boolean().catch(false),
  /**
   * The average period length in days, empty if user skips.
   */
  periodLength: z.number().int().min(1).max(31).optional().catch(undefined),
  /**
   * Symptoms chosen by user for tracking.
   */
  symptoms: z.array(z.enum(SYMPTOM_PREFERENCES)).catch([]),
});

export type Settings = z.infer<typeof SettingsSchema>;

/**
 * Handles defaults for empty fields to fall back to.
 */
export const DEFAULT_SETTINGS: Settings = SettingsSchema.parse({});
