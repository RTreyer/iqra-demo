/**
 * The guided demo tour (app/tour): Hudhud's story, then one short lesson per task type, for
 * students and teachers who try Iqra on their own phone in two to three minutes. The texts are
 * English, for visitors who do not read Arabic; the lessons themselves stay as in the app.
 */

import type { Href } from "expo-router";

import { getLesson } from "@/content";
import type { Lesson } from "@/content/types";

export type TourStop =
  | { kind: "story"; label: string; why: string }
  | {
      kind: "lesson";
      lessonId: string;
      /** How many rounds of the lesson the tour plays, so each stop takes a few seconds. */
      keep: number;
      label: string;
      why: string;
      /** Play the worked example (a hand shows the task once) before the task. */
      example?: boolean;
    };

export const TOUR: readonly TourStop[] = [
  {
    kind: "story",
    label: "Hudhud’s story",
    why: "A child learns alone. The story gives a reason: Hudhud wants to read his friend’s note.",
  },
  {
    kind: "lesson",
    lessonId: "u1-2",
    keep: 2,
    label: "Listen and choose",
    why: "Hudhud says a word, the child taps its picture. No reading needed.",
  },
  {
    kind: "lesson",
    lessonId: "u2-2",
    keep: 2,
    label: "Find the letter",
    why: "Every tap is checked. Try a wrong one: Hudhud says “try again”, never the answer.",
  },
  {
    kind: "lesson",
    lessonId: "u2-4",
    keep: 1,
    label: "Trace the letter",
    why: "A hand shows it once. Then write it with your finger: the app checks the shape.",
    example: true,
  },
  {
    kind: "lesson",
    lessonId: "u3-3",
    keep: 1,
    label: "Build the word",
    why: "Tap the syllables in order to write the word into Hudhud’s letter.",
  },
  {
    kind: "lesson",
    lessonId: "u1-3",
    keep: 2,
    label: "Right or wrong?",
    why: "Values from the school book: is this the right thing to do?",
  },
  {
    kind: "lesson",
    lessonId: "math-u2-1",
    keep: 2,
    label: "Count",
    why: "Maths with Eastern Arabic digits (١ ٢ ٣), as in the Yemeni school book.",
  },
  {
    kind: "lesson",
    lessonId: "math-u1-9",
    keep: 2,
    label: "More or less?",
    why: "Comparing two groups. Pictures first, symbols come later in the book.",
  },
];

export const TOUR_STEPS = TOUR.length;

/** The chapter name app/intro.tsx uses for the tour's short story. */
export const TOUR_STORY = "tour";

/** Where step `i` (0-based) of the tour is shown; past the last step, the end screen. */
export function tourHref(i: number): Href {
  if (i >= TOUR_STEPS) return "/tour/end";
  return TOUR[i].kind === "story" ? `/intro?chapter=${TOUR_STORY}` : `/tour/${i + 1}`;
}

/** The first steps of a lesson, so a tour stop stays short. The lesson itself is unchanged. */
export function shortLesson(lesson: Lesson, keep: number): Lesson {
  const n = Math.max(1, keep);
  switch (lesson.type) {
    case "story":
      return { ...lesson, lines: lesson.lines.slice(0, n) };
    case "naming":
      return { ...lesson, items: lesson.items.slice(0, Math.max(n, 2)) };
    case "letter_pick":
      return { ...lesson, rounds: lesson.rounds.slice(0, n) };
    case "word_read":
      return { ...lesson, rounds: lesson.rounds.slice(0, n) };
    case "build_word":
      return { ...lesson, rounds: lesson.rounds.slice(0, n) };
    case "counting":
      return { ...lesson, rounds: lesson.rounds.slice(0, n) };
    case "arithmetic":
      return { ...lesson, rounds: lesson.rounds.slice(0, n) };
    case "picture_choice":
      return { ...lesson, rounds: lesson.rounds.slice(0, n) };
    case "compare":
      return { ...lesson, rounds: lesson.rounds.slice(0, n) };
    case "number_fill":
      return { ...lesson, rounds: lesson.rounds.slice(0, n) };
    case "listen_pick":
      return { ...lesson, questions: lesson.questions.slice(0, n) };
    case "behavior":
      return { ...lesson, behaviors: lesson.behaviors.slice(0, n) };
    case "matching":
      return { ...lesson, pairs: lesson.pairs.slice(0, Math.max(n, 2)) };
    case "trace":
      return lesson.sentence ? lesson : { ...lesson, targets: lesson.targets.slice(0, n) };
    case "sort":
      return { ...lesson, items: lesson.items.slice(0, Math.max(n * 2, 4)) };
  }
}

/** The tour stop for a 1-based step in the address (/tour/2), with its lesson; null if none. */
export function tourLessonStop(step: number) {
  const stop = TOUR[step - 1];
  if (!stop || stop.kind !== "lesson") return null;
  const found = getLesson(stop.lessonId);
  return found ? { stop, index: step - 1 } : null;
}
