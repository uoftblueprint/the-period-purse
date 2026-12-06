import { parseStoredSettings } from "./parse-stored-settings";
import { DEFAULT_SETTINGS } from "./settings-types";

const parse = (stored: unknown) => parseStoredSettings(JSON.stringify(stored));

describe("parseStoredSettings", () => {
  it.each([
    ["nothing stored", null],
    ["an empty string", ""],
    ["malformed JSON", "{not json"],
    ["an array", "[]"],
    ["null", "null"],
  ])("returns the default for %s", (_, raw) => {
    expect(parseStoredSettings(raw)).toEqual(DEFAULT_SETTINGS);
  });

  it("keeps valid settings", () => {
    const stored = {
      setupDone: true,
      periodLength: 5,
      symptoms: ["mood", "sleep"],
    };
    expect(parse(stored)).toEqual(stored);
  });

  it("fills in fields that are missing", () => {
    expect(parse({ setupDone: true })).toEqual({
      setupDone: true,
      symptoms: [],
    });
  });

  it("replaces an invalid field and keeps the rest", () => {
    expect(parse({ setupDone: "yes", periodLength: 5 })).toEqual({
      setupDone: false,
      periodLength: 5,
      symptoms: [],
    });
  });

  it.each([0, 32, 2.5, "5"])(
    "drops an invalid periodLength %p",
    (periodLength) => {
      expect(parse({ setupDone: true, periodLength })).toEqual({
        setupDone: true,
        symptoms: [],
      });
    },
  );

  it("drops the whole symptoms list if any entry is invalid", () => {
    expect(parse({ symptoms: ["mood", "nope"] })).toEqual({
      setupDone: false,
      symptoms: [],
    });
  });

  it("ignores unknown keys", () => {
    expect(parse({ setupDone: true, extra: 1 })).toEqual({
      setupDone: true,
      symptoms: [],
    });
  });
});
