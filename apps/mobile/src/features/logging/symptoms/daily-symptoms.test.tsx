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
  const native = jest.requireActual('react-native-web');
  return { ...native, Keyboard: { dismiss: jest.fn() }, KeyboardAvoidingView: native.View };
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
    HelperText: ({ visible, children }: any) => (visible ? React.createElement('p', null, children) : null),
    TextInput: ({ value, onChangeText, accessibilityLabel }: any) => React.createElement('input', {
      'aria-label': accessibilityLabel, value, onChange: (event: any) => onChangeText(event.target.value),
    }),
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

const SECTION_TITLES = ['Flow', 'Mood', 'Sleep', 'Cramps', 'Exercise', 'Notes'];

describe('DailySymptoms', () => {
  let container: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;

  const flush = () => act(async () => { for (let i = 0; i < 5; i += 1) await Promise.resolve(); });
  const buttonLabels = () => Array.from(container.querySelectorAll('[role="button"]')).map((element) => element.getAttribute('aria-label'));
  const sections = () => buttonLabels().filter((label): label is string => !!label && SECTION_TITLES.includes(label));
  const press = (label: string) => act(() => {
    (container.querySelector(`[aria-label="${label}"]`) as HTMLElement).click();
  });
  const saveButton = () => Array.from(container.querySelectorAll('button')).find((button) => button.textContent === 'Save')!;

  async function renderForm(date = '2026-10-29') {
    const onClose = jest.fn();
    act(() => root.render(<DailySymptoms initialDate={date} onClose={onClose} />));
    await flush();
    return onClose;
  }

  beforeEach(async () => {
    (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
    await AsyncStorage.clear();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    delete (globalThis as any).IS_REACT_ACT_ENVIRONMENT;
  });

  afterAll(() => dom.window.close());

  it('shows every section by default', async () => {
    await renderForm();
    expect(sections()).toEqual(SECTION_TITLES);
  });

  it('shows only tracked symptoms, always keeping flow and notes', async () => {
    await setAllTrackingPreferences({ flow: true, mood: false, sleep: true, cramps: false, exercise: false, ovulation: true });
    await renderForm();
    expect(sections()).toEqual(['Flow', 'Sleep', 'Notes']);
  });

  it('updates right away when a tracking switch changes', async () => {
    await renderForm();
    await act(() => setTrackingPreference('mood', false));
    await flush();
    expect(sections()).not.toContain('Mood');
    await act(() => setTrackingPreference('mood', true));
    await flush();
    expect(sections()).toContain('Mood');
  });

  it('saves one symptom while keeping the others, flow and notes', async () => {
    await saveDay({ date: '2026-10-29', flow: 'Heavy', notes: 'Kept', sleep: 420, cramps: 'Bad' });
    const onClose = await renderForm();
    expect(saveButton().disabled).toBe(true);

    press('Happy mood');
    expect(saveButton().disabled).toBe(false);
    act(() => saveButton().click());
    await flush();

    expect(onClose).toHaveBeenCalled();
    expect(await getLoggedDays()).toEqual([{ date: '2026-10-29', flow: 'Heavy', notes: 'Kept', sleep: 420, cramps: 'Bad', mood: 'Happy', exercise: null }]);
  });

  it('clears a symptom by tapping its selected option again', async () => {
    await saveDay({ date: '2026-10-29', cramps: 'Bad' });
    await renderForm();
    press('Bad cramps');
    act(() => saveButton().click());
    await flush();
    expect((await getLoggedDays())[0].cramps).toBeNull();
  });

  it('keeps a hidden symptom’s data and shows it again when turned back on', async () => {
    await saveDay({ date: '2026-10-29', mood: 'Sad' });
    await setTrackingPreference('mood', false);
    await renderForm();
    press('Light flow');
    act(() => saveButton().click());
    await flush();
    expect((await getLoggedDays())[0]).toMatchObject({ mood: 'Sad', flow: 'Light' });

    await act(() => setTrackingPreference('mood', true));
    act(() => root.unmount());
    root = createRoot(container);
    await renderForm();
    // Sad shows as selected: tapping it again clears the loaded value.
    press('Sad mood');
    act(() => saveButton().click());
    await flush();
    expect((await getLoggedDays())[0].mood).toBeNull();
  });

  it('waits for both an exercise type and minutes before enabling Save', async () => {
    await renderForm();
    press('Yoga exercise');
    expect(saveButton().disabled).toBe(true);
    expect(container.textContent).toContain('Add how long you exercised to save it.');

    const minutes = container.querySelector('input[aria-label="Exercise minutes"]') as HTMLInputElement;
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, 'value')!.set!;
      setter.call(minutes, '30');
      minutes.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    });
    expect(saveButton().disabled).toBe(false);
    act(() => saveButton().click());
    await flush();
    expect((await getLoggedDays())[0].exercise).toEqual({ type: 'Yoga', minutes: 30 });
  });

  it('asks before discarding an edit to a new symptom', async () => {
    const onClose = await renderForm();
    press('Terrible cramps');
    press('Close symptom logging');
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain('Unsaved changes');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('keeps future dates disabled', async () => {
    await renderForm('2026-10-29');
    expect(container.querySelector('[aria-label="Next day"]')!.getAttribute('aria-disabled')).toBe('true');
  });
});
