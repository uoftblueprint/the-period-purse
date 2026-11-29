import { DEFAULT_TRACKING_PREFERENCES } from '@/features/settings';

import { clampDuration } from './symptom-duration-input';
import {
  SYMPTOM_SECTIONS, canLogSymptomDate, canSaveSymptomDraft, clampDailyMinutes, emptySymptomDraft, exerciseDraftProblem, formatSymptomDate,
  hasSymptomChanges, shiftSymptomDate, symptomDraftFromLog, symptomDraftToLog, toLocalDateKey, visibleSymptomSections, type SymptomDraft,
} from './symptom-draft';

const draftWith = (fields: Partial<SymptomDraft>): SymptomDraft => ({ ...emptySymptomDraft(), ...fields });

describe('symptom logging date navigation', () => {
  it('uses the local calendar date without mutating the supplied Date', () => {
    const date = new Date(2026, 0, 1, 0, 15);
    const timestamp = date.getTime();
    expect(toLocalDateKey(date)).toBe('2026-01-01');
    expect(date.getTime()).toBe(timestamp);
  });

  it.each([
    ['2026-01-01', -1, '2025-12-31'],
    ['2024-02-28', 1, '2024-02-29'],
    ['2024-02-29', 1, '2024-03-01'],
    ['2026-03-08', 1, '2026-03-09'],
    ['2026-11-01', -1, '2026-10-31'],
  ] as const)('moves %s by %s day to %s', (date, direction, expected) => {
    expect(shiftSymptomDate(date, direction)).toBe(expected);
  });

  it('allows today and past days, and rejects future or invalid dates', () => {
    expect(canLogSymptomDate('2026-10-29', '2026-10-29')).toBe(true);
    expect(canLogSymptomDate('2026-10-28', '2026-10-29')).toBe(true);
    expect(canLogSymptomDate('2026-10-30', '2026-10-29')).toBe(false);
    expect(canLogSymptomDate('2026-02-30', '2026-10-29')).toBe(false);
    expect(canLogSymptomDate('0999-12-31', '2026-10-29')).toBe(false);
  });

  it('formats the date shown in the legacy heading', () => {
    expect(formatSymptomDate('2026-10-29')).toBe('October 29, 2026');
  });
});

describe('temporary symptom draft', () => {
  it('initializes every editable field from a saved record', () => {
    expect(symptomDraftFromLog({
      date: '2026-10-29', flow: 'Light', notes: 'A note', mood: 'Happy', cramps: 'Bad', sleep: 450,
      exercise: { type: 'Yoga', minutes: 30 },
    })).toEqual({ flow: 'Light', notes: 'A note', mood: 'Happy', cramps: 'Bad', sleep: 450, exercise: { type: 'Yoga', minutes: 30 } });
    expect(symptomDraftFromLog({ date: '2026-10-29', flow: 'Light', notes: 'A note' })).toEqual(draftWith({ flow: 'Light', notes: 'A note' }));
    expect(symptomDraftFromLog()).toEqual(emptySymptomDraft());
  });

  it('compares against the saved baseline, including clearing and reverting', () => {
    const baseline = draftWith({ flow: 'Heavy', notes: 'A note' });
    expect(hasSymptomChanges({ ...baseline }, baseline)).toBe(false);
    expect(hasSymptomChanges(emptySymptomDraft(), baseline)).toBe(true);
    expect(hasSymptomChanges({ ...baseline, notes: 'Edited' }, baseline)).toBe(true);
    expect(hasSymptomChanges({ ...baseline, notes: ' A note  ' }, baseline)).toBe(false);
  });

  it('starts empty, with whitespace-only notes leaving Save disabled', () => {
    expect(hasSymptomChanges(emptySymptomDraft())).toBe(false);
    expect(hasSymptomChanges(draftWith({ notes: '  \n ' }))).toBe(false);
  });

  it('treats None as an explicit flow choice and enables notes-only drafts', () => {
    expect(hasSymptomChanges(draftWith({ flow: 'None' }))).toBe(true);
    expect(hasSymptomChanges(draftWith({ flow: 'Light' }))).toBe(true);
    expect(hasSymptomChanges(draftWith({ notes: 'A note' }))).toBe(true);
  });

  it('does not carry edits into the next empty draft', () => {
    const first = emptySymptomDraft();
    first.flow = 'Heavy';
    first.exercise.type = 'Cardio';
    expect(emptySymptomDraft()).toEqual({ flow: null, notes: '', mood: null, cramps: null, sleep: null, exercise: { type: null, minutes: null } });
  });
});

describe('new symptom fields in the draft', () => {
  const saved = draftWith({ flow: 'Light', mood: 'Sad', cramps: 'Good', sleep: 480, exercise: { type: 'Cardio', minutes: 45 } });

  it.each<[string, Partial<SymptomDraft>]>([
    ['mood', { mood: 'Happy' }],
    ['cramps', { cramps: 'Terrible' }],
    ['sleep', { sleep: 420 }],
    ['exercise type', { exercise: { type: 'Yoga', minutes: 45 } }],
    ['exercise minutes', { exercise: { type: 'Cardio', minutes: 60 } }],
  ])('enables Save when %s changes', (_, change) => {
    expect(canSaveSymptomDraft({ ...saved, ...change }, saved)).toBe(true);
  });

  it.each<[string, Partial<SymptomDraft>]>([
    ['mood', { mood: null }],
    ['cramps', { cramps: null }],
    ['sleep', { sleep: null }],
    ['exercise', { exercise: { type: null, minutes: null } }],
  ])('enables Save when %s is cleared', (_, change) => {
    expect(canSaveSymptomDraft({ ...saved, ...change }, saved)).toBe(true);
  });

  it('enables Save when a new symptom is logged on an empty day', () => {
    expect(canSaveSymptomDraft(draftWith({ mood: 'lol' }))).toBe(true);
    expect(canSaveSymptomDraft(draftWith({ sleep: 1 }))).toBe(true);
    expect(canSaveSymptomDraft(draftWith({ exercise: { type: 'Strength', minutes: 20 } }))).toBe(true);
  });

  it('treats 0 minutes of sleep or exercise the same as empty', () => {
    expect(hasSymptomChanges(draftWith({ sleep: 0 }))).toBe(false);
    expect(hasSymptomChanges(draftWith({ exercise: { type: null, minutes: 0 } }))).toBe(false);
  });

  it('keeps Save disabled until exercise has both a type and minutes', () => {
    expect(exerciseDraftProblem({ type: 'Yoga', minutes: null })).toBe('minutes');
    expect(exerciseDraftProblem({ type: null, minutes: 30 })).toBe('type');
    expect(exerciseDraftProblem({ type: null, minutes: null })).toBeNull();
    expect(canSaveSymptomDraft(draftWith({ exercise: { type: 'Yoga', minutes: null } }))).toBe(false);
    expect(canSaveSymptomDraft(draftWith({ exercise: { type: null, minutes: 30 } }))).toBe(false);
  });

  it('still counts a half-filled exercise as unsaved, so leaving asks to discard it', () => {
    expect(hasSymptomChanges(draftWith({ exercise: { type: 'Yoga', minutes: null } }))).toBe(true);
    expect(hasSymptomChanges({ ...saved, exercise: { type: 'Cardio', minutes: null } }, saved)).toBe(true);
  });

  it('flags every new field for the discard confirmation once edited', () => {
    for (const change of [{ mood: 'Angry' }, { cramps: 'None' }, { sleep: 30 }, { exercise: { type: 'Yoga', minutes: null } }] as Partial<SymptomDraft>[]) {
      expect(hasSymptomChanges(draftWith(change))).toBe(true);
    }
  });

  it('keeps minutes whole and within one day', () => {
    expect(clampDailyMinutes(2000)).toBe(1440);
    expect(clampDailyMinutes(-5)).toBeNull();
    expect(clampDailyMinutes(0)).toBeNull();
    expect(clampDailyMinutes(30.4)).toBe(30);
    expect(clampDailyMinutes(null)).toBeNull();
  });
});

describe('saving a draft', () => {
  const all = SYMPTOM_SECTIONS;

  it('saves cleared fields as null so the merge clears them', () => {
    expect(symptomDraftToLog('2026-10-29', emptySymptomDraft(), all)).toEqual({
      date: '2026-10-29', flow: null, mood: null, cramps: null, sleep: null, exercise: null, notes: null,
    });
  });

  it('saves filled-in values, trimming notes', () => {
    const draft = draftWith({ flow: 'Heavy', mood: 'Great', cramps: 'Bad', sleep: 455, exercise: { type: 'Yoga', minutes: 30 }, notes: ' tired ' });
    expect(symptomDraftToLog('2026-10-29', draft, all)).toEqual({
      date: '2026-10-29', flow: 'Heavy', mood: 'Great', cramps: 'Bad', sleep: 455, exercise: { type: 'Yoga', minutes: 30 }, notes: 'tired',
    });
  });

  it('leaves out hidden symptoms so turning one off never clears its data', () => {
    const draft = draftWith({ flow: 'Light', mood: null, sleep: null });
    expect(symptomDraftToLog('2026-10-29', draft, ['flow', 'notes'])).toEqual({ date: '2026-10-29', flow: 'Light', notes: null });
  });
});

describe('tracked sections', () => {
  it('shows every section in the old app order when everything is tracked', () => {
    expect(visibleSymptomSections(DEFAULT_TRACKING_PREFERENCES)).toEqual(['flow', 'mood', 'sleep', 'cramps', 'exercise', 'notes']);
  });

  it('hides untracked symptoms but always shows flow and notes', () => {
    const none = { flow: false, mood: false, sleep: false, cramps: false, exercise: false, ovulation: false };
    expect(visibleSymptomSections(none)).toEqual(['flow', 'notes']);
    expect(visibleSymptomSections({ ...none, sleep: true, cramps: true })).toEqual(['flow', 'sleep', 'cramps', 'notes']);
  });
});

describe('duration input range', () => {
  it('keeps hours from 0 to 24 and minutes from 0 to 59', () => {
    expect(clampDuration('7', '30')).toEqual({ fields: { hours: '7', minutes: '30' }, total: 450, clamped: false });
    expect(clampDuration('30', '')).toEqual({ fields: { hours: '24', minutes: '' }, total: 1440, clamped: true });
    expect(clampDuration('1', '75')).toEqual({ fields: { hours: '1', minutes: '59' }, total: 119, clamped: true });
    expect(clampDuration('24', '10')).toEqual({ fields: { hours: '24', minutes: '0' }, total: 1440, clamped: true });
  });

  it('clears the value when both fields are empty or zero', () => {
    expect(clampDuration('', '').total).toBeNull();
    expect(clampDuration('0', '0').total).toBeNull();
    expect(clampDuration('0', '05')).toEqual({ fields: { hours: '0', minutes: '05' }, total: 5, clamped: false });
  });
});
