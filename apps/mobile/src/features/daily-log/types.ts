import { z } from 'zod';

import { FLOW_LEVELS } from './flow-levels';
import { CRAMP_LEVELS, EXERCISE_TYPES, MAX_DAILY_MINUTES, MOOD_OPTIONS } from './symptom-options';

export { FLOW_LEVEL, FLOW_LEVELS } from './flow-levels';
export type { FlowLevel } from './flow-levels';

const dailyMinutes = z.number().int().min(1).max(MAX_DAILY_MINUTES);

/**
 * Everything logged for one calendar day. Other symptoms will be added here
 * as optional fields by later features. Each optional field ends in
 * `.catch(undefined)` so an invalid stored value is removed without dropping
 * the rest of the day.
 */
export const DailyLogSchema = z.object({
  /** Local calendar date as YYYY-MM-DD. */
  date: z.iso.date(),
  flow: z.enum(FLOW_LEVELS).nullable().optional().catch(undefined),
  notes: z.string().max(500).nullable().optional().catch(undefined),
  mood: z.enum(MOOD_OPTIONS).nullable().optional().catch(undefined),
  cramps: z.enum(CRAMP_LEVELS).nullable().optional().catch(undefined),
  /** Total whole minutes slept, 1 to 1440. */
  sleep: dailyMinutes.nullable().optional().catch(undefined),
  exercise: z.object({ type: z.enum(EXERCISE_TYPES), minutes: dailyMinutes }).nullable().optional().catch(undefined),
  ovulation: z.boolean().nullable().optional().catch(undefined),
});

export type DailyLog = z.infer<typeof DailyLogSchema>;
