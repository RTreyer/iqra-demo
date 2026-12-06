/** A lesson of the app, played by the lesson engine (components/LessonView.tsx). */

import { useLocalSearchParams } from "expo-router";
import React from "react";

import { LessonView } from "@/components/LessonView";
import { firstParam } from "@/lib/params";

export default function LessonScreen() {
  const lessonId =
    firstParam(useLocalSearchParams<{ lessonId?: string | string[] }>().lessonId) ?? "";
  return <LessonView lessonId={lessonId} />;
}
