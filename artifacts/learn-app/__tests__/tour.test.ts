import { getLesson } from "@/content";
import { TOUR, TOUR_STEPS, shortLesson, tourHref, tourLessonStop } from "@/content/tour";
import type { Lesson } from "@/content/types";
import { DEMO_START, startDemoFresh } from "@/lib/demoStart";

/** How many rounds a lesson has, whatever its type calls them. */
function rounds(lesson: Lesson): number {
  switch (lesson.type) {
    case "matching":
      return lesson.pairs.length;
    case "behavior":
      return lesson.behaviors.length;
    case "trace":
      return lesson.targets.length;
    case "sort":
      return lesson.items.length;
    case "counting":
    case "compare":
    case "picture_choice":
      return lesson.rounds.length;
    default:
      return -1;
  }
}

/** A plain in-memory Storage. */
function memoryStorage(entries: Record<string, string>): Storage {
  const map = new Map(Object.entries(entries));
  return {
    get length() {
      return map.size;
    },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, String(v)),
    removeItem: (k) => void map.delete(k),
    clear: () => map.clear(),
  };
}

describe("demo tour", () => {
  it("plays lessons that exist, each of another type, none that needs hearing", () => {
    const types = new Set<string>();
    for (const stop of TOUR) {
      const found = getLesson(stop.lessonId);
      expect(found).not.toBeNull();
      types.add(found!.lesson.type);
    }
    expect(types.size).toBe(TOUR.length);
    for (const listening of [
      "listen_pick",
      "letter_pick",
      "word_read",
      "build_word",
      "naming",
      "behavior",
    ])
      expect(types.has(listening)).toBe(false);
  });

  it("keeps each stop short without changing the lesson in the app", () => {
    for (const stop of TOUR) {
      const lesson = getLesson(stop.lessonId)!.lesson;
      const before = rounds(lesson);
      const short = shortLesson(lesson, stop.keep);
      expect(rounds(short)).toBeLessThan(before + 1);
      expect(rounds(short)).toBeLessThanOrEqual(Math.max(stop.keep * 2, 4));
      expect(rounds(lesson)).toBe(before);
      expect(short.id).toBe(lesson.id);
    }
  });

  it("leads through every stop to the end", () => {
    expect(tourHref(0)).toBe("/tour/1");
    expect(tourHref(TOUR_STEPS)).toBe("/tour/end");
    expect(tourLessonStop(1)?.index).toBe(0);
    expect(tourLessonStop(0)).toBeNull();
    expect(tourLessonStop(TOUR_STEPS + 1)).toBeNull();
  });

  it("starts every visit from scratch, in English with the voice off", () => {
    const storage = memoryStorage({
      "@kidlearn_progress_v1": "{}",
      "@iqra_settings_v1": '{"sound":true}',
      "@iqra_profiles_v1": "{}",
      iqra_ui_language: "ar",
      "other-site": "kept",
    });
    startDemoFresh(storage);
    expect(storage.getItem("@kidlearn_progress_v1")).toBeNull();
    expect(storage.getItem("@iqra_profiles_v1")).toBeNull();
    expect(storage.getItem("other-site")).toBe("kept");
    for (const [key, value] of Object.entries(DEMO_START)) expect(storage.getItem(key)).toBe(value);
    expect(JSON.parse(storage.getItem("@iqra_settings_v1")!).sound).toBe(false);
  });
});
