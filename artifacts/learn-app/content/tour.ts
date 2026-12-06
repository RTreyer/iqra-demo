/**
 * The guided demo tour (app/index.tsx, app/tour): one short lesson per task type, for students
 * and teachers who try Iqra on their own phone in about two minutes, with the voice off. Only
 * tasks that work without hearing are on it: no "listen and choose", no sentence to judge. The texts are English,
 * for visitors who do not read Arabic; the lessons themselves stay as in the app.
 */

import type { Href } from "expo-router";

import { getLesson } from "@/content";
import type { Lesson } from "@/content/types";

export type TourStop = {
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
    lessonId: "u1-4",
    keep: 3,
    label: "Match the pairs",
    why: "Words from the school book with pictures. Each Arabic word has its meaning below.",
  },
  {
    lessonId: "u2-4",
    keep: 1,
    label: "Trace the letter",
    why: "A hand shows it once. Then write it with your finger: the app checks the shape.",
    example: true,
  },
  {
    lessonId: "math-u2-1",
    keep: 2,
    label: "Count",
    why: "Digits as in the Yemeni book (١ ٢ ٣). Try a wrong one: Hudhud says “try again”, never the answer.",
  },
  {
    lessonId: "math-u1-1",
    keep: 2,
    label: "Same size",
    why: "Look and compare: which one is the same size as the picture on top?",
  },
  {
    lessonId: "math-u1-9",
    keep: 2,
    label: "More or less?",
    why: "Comparing two groups: more, fewer or the same number?",
  },
  {
    lessonId: "math-u1-2",
    keep: 2,
    label: "Sort",
    why: "The first maths unit: small things go in the pencil case, big ones in the bag.",
  },
];

export const TOUR_STEPS = TOUR.length;

/** Where step `i` (0-based) of the tour is shown; past the last step, the end screen. */
export function tourHref(i: number): Href {
  return i >= TOUR_STEPS ? "/tour/end" : `/tour/${i + 1}`;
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
export function tourLessonStop(step: number) {
  const stop = TOUR[step - 1];
  if (!stop || !getLesson(stop.lessonId)) return null;
  return { stop, index: step - 1 };
}
