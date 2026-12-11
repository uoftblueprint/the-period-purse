import {
  DEFAULT_SETTINGS,
  SettingsSchema,
  type Settings,
} from "./settings-types";

/**
 * Parses the stored settings.
 * Never throws: if data is missing or unreadable, the defaults are returned;
 * specific invalid fields fall back to their defaults.
 *
 * @param raw the stored json string, or null if nothing is stored
 * @returns the parsed settings
 */
export function parseStoredSettings(raw: string | null): Settings {
  if (!raw) return DEFAULT_SETTINGS;

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return DEFAULT_SETTINGS;
  }

  const result = SettingsSchema.safeParse(json);

  if (!result.success) return DEFAULT_SETTINGS;

  return result.data;
}
