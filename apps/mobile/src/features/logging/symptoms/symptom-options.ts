import CrampsBad from '@/assets/icons/logging/symptoms/cramps/cramps-bad.svg';
import CrampsGood from '@/assets/icons/logging/symptoms/cramps/cramps-good.svg';
import CrampsNeutral from '@/assets/icons/logging/symptoms/cramps/cramps-neutral.svg';
import CrampsNone from '@/assets/icons/logging/symptoms/cramps/cramps-nocramps.svg';
import CrampsTerrible from '@/assets/icons/logging/symptoms/cramps/cramps-terrible.svg';
import type { CrampLevel, ExerciseType, Mood } from '@/features/daily-log';

import type { SymptomOption } from './symptom-option-picker';

// Section header icons, as in the old app's accordions.
export { default as MoodSectionIcon } from '@/assets/icons/logging/symptoms/cramps/cramps-neutral.svg';
export { default as CrampsSectionIcon } from '@/assets/icons/logging/symptoms/cramps/cramps-terrible.svg';
export { default as SleepSectionIcon } from '@/assets/icons/logging/symptoms/sleep-moon.svg';
export { default as ExerciseSectionIcon } from '@/assets/icons/logging/symptoms/exercise/exercise-icon.svg';

/** The old app's picker order. Mood and exercise icons are full-colour emoji. */
export const MOOD_PICKER_OPTIONS: readonly SymptomOption<Mood>[] = [
  { value: 'Happy', icon: require('@/assets/icons/logging/symptoms/mood/mood-happy.png') },
  { value: 'Neutral', icon: require('@/assets/icons/logging/symptoms/mood/mood-neutral.png') },
  { value: 'Sad', icon: require('@/assets/icons/logging/symptoms/mood/mood-sad.png') },
  { value: 'lol', icon: require('@/assets/icons/logging/symptoms/mood/mood-lol.png') },
  { value: 'idk', icon: require('@/assets/icons/logging/symptoms/mood/mood-idk.png') },
  { value: 'Great', icon: require('@/assets/icons/logging/symptoms/mood/mood-great.png') },
  { value: 'Sick', icon: require('@/assets/icons/logging/symptoms/mood/mood-sick.png') },
  { value: 'Angry', icon: require('@/assets/icons/logging/symptoms/mood/mood-angry.png') },
  { value: 'Loved', icon: require('@/assets/icons/logging/symptoms/mood/mood-loved.png') },
];

export const CRAMP_PICKER_OPTIONS: readonly SymptomOption<CrampLevel>[] = [
  { value: 'Neutral', icon: CrampsNeutral, tint: true },
  { value: 'Bad', icon: CrampsBad, tint: true },
  { value: 'Terrible', icon: CrampsTerrible, tint: true },
  { value: 'Good', icon: CrampsGood, tint: true },
  { value: 'None', icon: CrampsNone, tint: true },
];

export const EXERCISE_PICKER_OPTIONS: readonly SymptomOption<ExerciseType>[] = [
  { value: 'Cardio', icon: require('@/assets/icons/logging/symptoms/exercise/exercise-cardio.png') },
  { value: 'Yoga', icon: require('@/assets/icons/logging/symptoms/exercise/exercise-yoga.png') },
  { value: 'Strength', icon: require('@/assets/icons/logging/symptoms/exercise/exercise-strength.png') },
  { value: 'Ball sports', icon: require('@/assets/icons/logging/symptoms/exercise/exercise-ball-sports.png') },
  { value: 'Martial arts', icon: require('@/assets/icons/logging/symptoms/exercise/exercise-martial-arts.png') },
  { value: 'Water sports', icon: require('@/assets/icons/logging/symptoms/exercise/exercise-water-sports.png') },
  { value: 'Cycle sports', icon: require('@/assets/icons/logging/symptoms/exercise/exercise-cycle-sports.png') },
  { value: 'Racket sports', icon: require('@/assets/icons/logging/symptoms/exercise/exercise-racket-sports.png') },
  { value: 'Winter sports', icon: require('@/assets/icons/logging/symptoms/exercise/exercise-winter-sports.png') },
];
