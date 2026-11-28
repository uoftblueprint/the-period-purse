/** Persisted symptom values carried over from the old app. Order matches its pickers' data. */
export const MOOD_OPTIONS = ['Happy', 'Sad', 'Neutral', 'Sick', 'Angry', 'lol', 'idk', 'Great', 'Loved'] as const;
export const CRAMP_LEVELS = ['None', 'Good', 'Neutral', 'Bad', 'Terrible'] as const;
export const EXERCISE_TYPES = [
  'Cardio', 'Yoga', 'Strength', 'Ball sports', 'Martial arts',
  'Water sports', 'Cycle sports', 'Racket sports', 'Winter sports',
] as const;

export type Mood = (typeof MOOD_OPTIONS)[number];
export type CrampLevel = (typeof CRAMP_LEVELS)[number];
export type ExerciseType = (typeof EXERCISE_TYPES)[number];

/** Whole minutes in a day: the upper bound for sleep and exercise. */
export const MAX_DAILY_MINUTES = 1440;
