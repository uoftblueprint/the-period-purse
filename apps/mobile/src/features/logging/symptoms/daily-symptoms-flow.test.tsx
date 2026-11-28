import type { ReactNode } from 'react';

// Install the DOM after Expo's native setup, which owns the initial window global.
const { JSDOM } = require('jsdom');
const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', { url: 'http://localhost' });
Object.defineProperties(globalThis, {
  window: { configurable: true, value: dom.window },
  document: { configurable: true, value: dom.window.document },
  navigator: { configurable: true, value: dom.window.navigator },
  ShadowRoot: { configurable: true, value: dom.window.ShadowRoot },
  HTMLElement: { configurable: true, value: dom.window.HTMLElement },
});
const { act } = require('react') as typeof import('react');
const { DailySymptoms } = require('./daily-symptoms') as typeof import('./daily-symptoms');
const { getLoggedDays, saveDay } = require('@/features/daily-log') as typeof import('@/features/daily-log');
const { setAllTrackingPreferences, setTrackingPreference } = require('@/features/settings') as typeof import('@/features/settings');
const AsyncStorage = require('@react-native-async-storage/async-storage');

// Render through react-native-web; keep the form, draft, storage and preferences real.
jest.mock('react-native', () => {
  const React = require('react');
  const native = jest.requireActual('react-native-web');
  return {
    ...native,
    Keyboard: { dismiss: jest.fn() },
    KeyboardAvoidingView: native.View,
    TextInput: ({ value, onChangeText, accessibilityLabel }: {
      value: string;
      onChangeText: (text: string) => void;
      accessibilityLabel: string;
    }) => React.createElement('textarea', {
      'aria-label': accessibilityLabel,
      value,
      onChange: (event: { target: { value: string } }) => onChangeText(event.target.value),
    }),
  };
});
jest.mock('react-native-paper', () => {
  const React = require('react');
  const native = require('react-native-web');
  const button = ({ children, onPress, disabled }: any) => React.createElement('button', { onClick: onPress, disabled }, children);
  const Dialog = Object.assign(({ visible, children }: any) => (visible ? React.createElement('div', { role: 'dialog' }, children) : null), {
    Title: ({ children }: any) => React.createElement('h2', null, children),
    Content: ({ children }: any) => React.createElement('div', null, children),
    Actions: ({ children }: any) => React.createElement('div', null, children),
  });
  return {
    Button: button,
    Text: native.Text,
    ActivityIndicator: ({ accessibilityLabel }: any) => React.createElement('progress', { 'aria-label': accessibilityLabel }),
    Dialog,
    Portal: ({ children }: any) => children,
    MD3LightTheme: { colors: {} },
    configureFonts: ({ config }: any) => config,
    useTheme: () => require('@/constants/theme').theme,
  };
});
jest.mock('@/constants/button', () => ({
  AppButton: ({ children, onPress, disabled }: any) => require('react').createElement('button', { onClick: onPress, disabled }, children),
}));
jest.mock('react-native-reanimated', () => {
  const native = require('react-native-web');
  return {
    __esModule: true,
    default: { View: native.View },
    Easing: { inOut: () => undefined, quad: undefined },
    ReduceMotion: { System: 'system' },
    useSharedValue: (value: number) => ({ value }),
    useAnimatedStyle: () => ({}),
    withTiming: (value: number) => value,
  };
});
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('expo-image', () => ({ Image: () => null }));
jest.mock('@/hooks/use-today', () => ({ useToday: () => '2026-10-29' }));

const { createRoot } = require('react-dom/client') as {
  createRoot: (container: Element) => { render: (node: ReactNode) => void; unmount: () => void };
};

const date = '2026-10-29';

describe('DailySymptoms flow tracking', () => {
  let container: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;

  beforeEach(async () => {
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    await AsyncStorage.clear();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    Reflect.deleteProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT');
  });

  afterAll(() => dom.window.close());

  it('hides Flow when tracking is off and shows it again when it is re-enabled', async () => {
    await act(async () => root.render(<DailySymptoms initialDate={date} onClose={jest.fn()} />));
    expect(container.querySelector('[aria-label="Flow"]')).not.toBeNull();

    await act(() => setTrackingPreference('flow', false));
    expect(container.querySelector('[aria-label="Flow"]')).toBeNull();
    expect(container.querySelector('[aria-label="Notes"]')).not.toBeNull();

    await act(() => setTrackingPreference('flow', true));
    expect(container.querySelector('[aria-label="Flow"]')).not.toBeNull();
  });

  it('saves notes with every symptom off and preserves the stored flow', async () => {
    await saveDay({ date, flow: 'Heavy' });
    await setAllTrackingPreferences({
      flow: false, mood: false, cramps: false, sleep: false, exercise: false, ovulation: false,
    });
    const onClose = jest.fn();
    await act(async () => root.render(<DailySymptoms initialDate={date} onClose={onClose} />));

    const notes = container.querySelector<HTMLTextAreaElement>('textarea[aria-label="Symptom notes"]')!;
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(dom.window.HTMLTextAreaElement.prototype, 'value')!.set!;
      setter.call(notes, 'New note');
      notes.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    });
    const save = Array.from(container.querySelectorAll('button')).find((button) => button.textContent === 'Save')!;
    await act(async () => save.click());

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(await getLoggedDays()).toEqual([{ date, flow: 'Heavy', notes: 'New note' }]);
  });
});
