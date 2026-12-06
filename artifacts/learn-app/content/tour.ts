/**
 * The guided demo tour (app/index.tsx, app/tour): for students and teachers who try Iqra on their
 * own phone in about three minutes, with the voice off. It shows how a child finds its way, one
 * short lesson per task type, then the next day's review and the parents' corner. Only tasks
 * that work without hearing are on it: no "listen and choose", no sentence to judge. The texts
 * are English, for visitors who do not read Arabic; the app itself stays as it is.
 */

import type { Href } from "expo-router";

import { getLesson } from "@/content";
import type { Lesson } from "@/content/types";

type StopText = {
  label: string;
  /** What the visitor sees and why it matters, one or two lines. */
  why: string;
};

/** A lesson, cut to a few rounds, played in the lesson engine (app/tour/[step].tsx). */
export type LessonStop = StopText & {
  kind: "lesson";
  lessonId: string;
  /** How many rounds of the lesson the tour plays, so each stop takes a few seconds. */
  keep: number;
  /** Play the worked example (a hand shows the task once) before the task. */
  example?: boolean;
};

/**
 * A screen of the app, shown as it is but not to be tapped (components/tour/TourOverlay): the
 * address of the screen, the tour adds `?tour=<step>`.
 */
export type ScreenStop = StopText & { kind: "screen"; path: string };

export type TourStop = LessonStop | ScreenStop;

export const TOUR: readonly TourStop[] = [
  {
    kind: "screen",
    path: "/home",
    label: "The child’s world",
    why: "Nothing to read: the big play button opens the next lesson, the map of Yemen chooses the subject.",
  },
  {
    kind: "screen",
    path: "/unit/a2",
    label: "The learning path",
    why: "Each unit of the school book is a path. Hudhud waits at the next lesson; nothing is locked.",
  },
  {
    kind: "lesson",
    lessonId: "u1-4",
    keep: 3,
    label: "Match the pairs",
    why: "Words from the school book with pictures. Each Arabic word has its meaning below.",
  },
  {
    kind: "lesson",
    lessonId: "u2-24",
    keep: 1,
    label: "Trace the letter",
    why: "A hand shows how to write د: from the top down, then to the left. Then trace it yourself.",
    example: true,
  },
  {
    kind: "lesson",
    lessonId: "math-u2-1",
    keep: 2,
    label: "Count",
    why: "Digits as in the Yemeni book (١ ٢ ٣). Try a wrong one: Hudhud says “try again”, never the answer.",
  },
  {
    kind: "lesson",
    lessonId: "math-u1-12",
    keep: 2,
    label: "What comes next?",
    why: "Before numbers, the book trains patterns: look at the row and pick what comes next.",
  },
  {
    kind: "lesson",
    lessonId: "math-u1-9",
    keep: 2,
    label: "More or less?",
    why: "Comparing two groups: more, fewer or the same number?",
  },
  {
    kind: "lesson",
    lessonId: "math-u1-2",
    keep: 2,
    label: "Sort",
    why: "The first maths unit: small things go in the pencil case, big ones in the bag.",
  },
  {
    kind: "screen",
    path: "/review",
    label: "The next day: review",
    why: "Imagine it is tomorrow: your counting comes back. Mistakes return the next day, known items later and later.",
  },
  {
    kind: "screen",
    path: "/parents",
    label: "Parents’ corner",
    why: "Behind a PIN: one profile per child, what each learned per subject, and a voice test.",
  },
];

export const TOUR_STEPS = TOUR.length;
export const TOUR_TASKS = TOUR.filter((stop) => stop.kind === "lesson").length;

/** Where step `i` (0-based) of the tour is shown; past the last step, the end screen. */
export function tourHref(i: number): Href {
  if (i >= TOUR_STEPS) return "/tour/end";
  const stop = TOUR[i];
  return stop.kind === "screen" ? `${stop.path}?tour=${i + 1}` : `/tour/${i + 1}`;
}

/** The 0-based step a `tour` address parameter (1-based) names, or null. */
export function tourStepOf(param: string | undefined): number | null {
  const step = Number(param);
  return Number.isInteger(step) && step >= 1 && step <= TOUR_STEPS ? step - 1 : null;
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

/** The tour stop for a 1-based step in the address (/tour/2), with its index; null if none. */
export function tourLessonStop(step: number): { stop: LessonStop; index: number } | null {
  const stop = TOUR[step - 1];
  if (!stop || stop.kind !== "lesson" || !getLesson(stop.lessonId)) return null;
  return { stop, index: step - 1 };
}
