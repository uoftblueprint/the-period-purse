import { MAX_DAILY_MINUTES, type CrampLevel, type DailyLog, type ExerciseType, type FlowLevel, type Mood } from '@/features/daily-log';
import type { TrackingPreferences } from '@/features/settings';

/** Exercise is edited in two parts; it is saved only once both are filled in, or both cleared. */
export type ExerciseDraft = { type: ExerciseType | null; minutes: number | null };

export type SymptomDraft = {
  flow: FlowLevel | null;
  mood: Mood | null;
  cramps: CrampLevel | null;
  /** Whole minutes; 0 counts as empty. */
  sleep: number | null;
  exercise: ExerciseDraft;
  notes: string;
};

/** Sections in the old app's order. Flow and notes are always shown. */
export const SYMPTOM_SECTIONS = ['flow', 'mood', 'sleep', 'cramps', 'exercise', 'notes'] as const;
export type SymptomSectionKey = (typeof SYMPTOM_SECTIONS)[number];
const ALWAYS_SHOWN: readonly SymptomSectionKey[] = ['flow', 'notes'];

export function visibleSymptomSections(preferences: TrackingPreferences): SymptomSectionKey[] {
  return SYMPTOM_SECTIONS.filter((section) => ALWAYS_SHOWN.includes(section) || preferences[section as keyof TrackingPreferences]);
}

export const emptySymptomDraft = (): SymptomDraft => ({
  flow: null, mood: null, cramps: null, sleep: null, exercise: { type: null, minutes: null }, notes: '',
});

export function symptomDraftFromLog(day?: DailyLog): SymptomDraft {
  return {
    flow: day?.flow ?? null,
    mood: day?.mood ?? null,
    cramps: day?.cramps ?? null,
    sleep: day?.sleep ?? null,
    exercise: { type: day?.exercise?.type ?? null, minutes: day?.exercise?.minutes ?? null },
    notes: day?.notes ?? '',
  };
}

const minutesOrNull = (minutes: number | null) => (minutes && minutes > 0 ? minutes : null);

/** Whole minutes clamped to one day; anything else is treated as empty. */
export function clampDailyMinutes(minutes: number | null): number | null {
  if (minutes === null || !Number.isFinite(minutes)) return null;
  return minutesOrNull(Math.min(MAX_DAILY_MINUTES, Math.max(0, Math.round(minutes))));
}

/** What is missing from a half-filled exercise entry, or null when it can be saved. */
export function exerciseDraftProblem(exercise: ExerciseDraft): 'type' | 'minutes' | null {
  const minutes = minutesOrNull(exercise.minutes);
  if (exercise.type && !minutes) return 'minutes';
  if (!exercise.type && minutes) return 'type';
  return null;
}

export function hasSymptomChanges(draft: SymptomDraft, baseline: SymptomDraft = emptySymptomDraft()): boolean {
  return draft.flow !== baseline.flow
    || draft.mood !== baseline.mood
    || draft.cramps !== baseline.cramps
    || minutesOrNull(draft.sleep) !== minutesOrNull(baseline.sleep)
    || draft.exercise.type !== baseline.exercise.type
    || minutesOrNull(draft.exercise.minutes) !== minutesOrNull(baseline.exercise.minutes)
    || draft.notes.trim() !== baseline.notes.trim();
}

/** Save is enabled once anything changed and nothing is half-filled. */
export function canSaveSymptomDraft(draft: SymptomDraft, baseline?: SymptomDraft): boolean {
  return hasSymptomChanges(draft, baseline) && exerciseDraftProblem(draft.exercise) === null;
}

/**
 * The fields to save for `date`. Cleared fields are null so the merge clears
 * them. Hidden symptoms are left out, so turning one off never touches its data.
 */
export function symptomDraftToLog(date: string, draft: SymptomDraft, sections: readonly SymptomSectionKey[]): DailyLog {
  const exerciseMinutes = minutesOrNull(draft.exercise.minutes);
  const fields: Omit<DailyLog, 'date'> = {
    flow: draft.flow,
    mood: draft.mood,
    cramps: draft.cramps,
    sleep: minutesOrNull(draft.sleep),
    exercise: draft.exercise.type && exerciseMinutes ? { type: draft.exercise.type, minutes: exerciseMinutes } : null,
    notes: draft.notes.trim() || null,
  };
  const log: DailyLog = { date };
  for (const section of sections) Object.assign(log, { [section]: fields[section] });
  return log;
}

export function toLocalDateKey(date: Date): string {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((value, index) => String(value).padStart(index === 0 ? 4 : 2, '0'))
    .join('-');
}

function fromLocalDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

/** Always change a fresh Date; the legacy screen mutated selectedDate in place. */
export function shiftSymptomDate(key: string, direction: -1 | 1): string {
  const next = fromLocalDateKey(key);
  next.setDate(next.getDate() + direction);
  return toLocalDateKey(next);
}

export function canLogSymptomDate(key: string, today: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(key)
    && key >= '1000-01-01'
    && key <= today
    && toLocalDateKey(fromLocalDateKey(key)) === key;
}

export function formatSymptomDate(key: string): string {
  return fromLocalDateKey(key).toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric',
  });
}
