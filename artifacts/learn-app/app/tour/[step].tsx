/** One stop of the demo tour: a short lesson (content/tour.ts) in the lesson engine. */

import { Redirect, useLocalSearchParams } from "expo-router";
import React from "react";

import { LessonView } from "@/components/LessonView";
import { tourLessonStop } from "@/content/tour";
import { firstParam } from "@/lib/params";

export default function TourStop() {
  const step = Number(firstParam(useLocalSearchParams<{ step?: string | string[] }>().step));
  const found = Number.isInteger(step) ? tourLessonStop(step) : null;
  if (!found) return <Redirect href="/tour" />;
  // A new stop is a new lesson: start it fresh.
  return <LessonView key={step} lessonId={found.stop.lessonId} tourStep={found.index} />;
}
