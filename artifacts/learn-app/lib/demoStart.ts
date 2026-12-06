/**
 * The demo keeps nothing between visits: every page load starts the tour from scratch, with
 * English explanations and the voice off, as if the phone had never opened Iqra. Runs once,
 * before the providers read the stored settings (app/_layout.tsx). Web only.
 */

import { Platform } from "react-native";

import { LANGUAGE_KEY } from "@/context/LanguageContext";
import { SETTINGS_KEY } from "@/context/SettingsContext";
import { VOICE_HINT_KEY } from "@/hooks/useVoiceHint";
import { RELOADED_KEY } from "@/lib/serviceWorker";

const ARABIC_UNITS = ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8"];
const MATH_UNITS = ["math-u1", "math-u2", "math-u3", "math-u4", "math-u5"];

/** What a fresh demo phone has: English menus, voice off, the story counted as told. */
export const DEMO_START: Readonly<Record<string, string>> = {
  [LANGUAGE_KEY]: "en",
  // Every part of Hudhud's story counts as told, so no screen opens a chapter on its own.
  [SETTINGS_KEY]: JSON.stringify({
    sound: false,
    haptics: true,
    introSeen: true,
    chaptersSeen: ["arabic", "math", "end", ...ARABIC_UNITS, ...MATH_UNITS],
  }),
  [VOICE_HINT_KEY]: "1",
};

/** Whether `key` holds something of the app: progress, settings, profiles, language, hints. */
function isAppKey(key: string): boolean {
  if (key === RELOADED_KEY) return false; // guards against a reload loop after a load error
  return key.startsWith("@iqra") || key.startsWith("@kidlearn") || key.startsWith("iqra_");
}

export function startDemoFresh(storage: Storage | undefined = globalThis.localStorage): void {
  if (!storage) return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key !== null && isAppKey(key)) keys.push(key);
    }
    for (const key of keys) storage.removeItem(key);
    for (const [key, value] of Object.entries(DEMO_START)) storage.setItem(key, value);
  } catch {
    // Storage blocked (private mode): the app keeps everything in memory anyway.
  }
}

if (Platform.OS === "web" && typeof window !== "undefined") startDemoFresh();
