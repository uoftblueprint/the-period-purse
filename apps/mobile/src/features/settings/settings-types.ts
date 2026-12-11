import { z } from 'zod';

/**
 * Everything stored under the settings key. Each field ends in `.catch(...)`
 * so one bad stored value falls back to its default without losing the rest.
 */
export const SettingsSchema = z.object({
  /** True once onboarding has completed. Cleared by "Delete my data". */
  setupDone: z.boolean().catch(false),
  /** The average period length in days, absent if the user skipped it. */
  periodLength: z.number().int().min(1).max(31).optional().catch(undefined),
});

export type Settings = z.infer<typeof SettingsSchema>;

/** Every field has a fallback, so parsing an empty object gives the defaults. */
export const DEFAULT_SETTINGS: Settings = SettingsSchema.parse({});