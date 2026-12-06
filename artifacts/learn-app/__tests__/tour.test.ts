import { getLesson } from "@/content";
import { TOUR, TOUR_STEPS, shortLesson, tourHref, tourLessonStop } from "@/content/tour";
import type { Lesson } from "@/content/types";

/** How many rounds a lesson has, whatever its type calls them. */
function rounds(lesson: Lesson): number {
  switch (lesson.type) {
    case "listen_pick":
      return lesson.questions.length;
    case "behavior":
      return lesson.behaviors.length;
    case "trace":
      return lesson.targets.length;
    case "letter_pick":
    case "build_word":
    case "counting":
    case "compare":
      return lesson.rounds.length;
    default:
      return -1;
  }
}

describe("demo tour", () => {
  it("starts with the story and then plays lessons that exist, each of another type", () => {
    expect(TOUR[0].kind).toBe("story");
    const types = new Set<string>();
    for (const stop of TOUR.slice(1)) {
      expect(stop.kind).toBe("lesson");
      if (stop.kind !== "lesson") continue;
      const found = getLesson(stop.lessonId);
      expect(found).not.toBeNull();
      types.add(found!.lesson.type);
    }
    expect(types.size).toBe(TOUR.length - 1);
  });

  it("keeps each stop short without changing the lesson in the app", () => {
    for (const stop of TOUR) {
      if (stop.kind !== "lesson") continue;
      const lesson = getLesson(stop.lessonId)!.lesson;
      const before = rounds(lesson);
      const short = shortLesson(lesson, stop.keep);
      expect(rounds(short)).toBe(Math.min(stop.keep, before));
      expect(rounds(lesson)).toBe(before);
      expect(short.id).toBe(lesson.id);
    }
  });

  it("leads from the story through every stop to the end", () => {
    expect(tourHref(0)).toBe("/intro?chapter=tour");
    expect(tourHref(1)).toBe("/tour/2");
    expect(tourHref(TOUR_STEPS)).toBe("/tour/end");
    expect(tourLessonStop(2)?.index).toBe(1);
    expect(tourLessonStop(1)).toBeNull();
    expect(tourLessonStop(TOUR_STEPS + 1)).toBeNull();
  });
});
