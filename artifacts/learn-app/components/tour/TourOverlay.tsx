/**
 * A screen stop of the demo tour (content/tour.ts): the app's own screen stays as it is, but
 * taps do not reach it (the visitor looks, the tour does not get lost in the app), and a card
 * at the bottom says what to look at, with the way on. Mounted once over every screen
 * (app/_layout.tsx); it shows only on an address with `?tour=<step>` of a screen stop.
 */

import { router, useGlobalSearchParams, usePathname } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Icon } from "@/components/world/Icon";
import { TOUR, TOUR_STEPS, tourHref, tourStepOf } from "@/content/tour";
import { useScreenPadding } from "@/hooks/useScreenPadding";
import * as haptics from "@/lib/haptics";
import { firstParam } from "@/lib/params";
import { stopSpeaking } from "@/lib/speech";
import { shadow, yemen } from "@/theme/tokens";

export function TourOverlay() {
  const pad = useScreenPadding();
  const path = usePathname();
  const step = tourStepOf(firstParam(useGlobalSearchParams<{ tour?: string | string[] }>().tour));
  const stop = step === null ? undefined : TOUR[step];
  if (step === null || !stop || stop.kind !== "screen" || stop.path !== path) return null;
  const next = TOUR[step + 1];
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none" testID="tour-overlay">
      {/* Holds every tap: the screen is only shown. */}
      <View style={StyleSheet.absoluteFill} pointerEvents="auto" />
      <View style={[styles.card, { bottom: 10 + Math.max(0, pad.bottom - 34) }]}>
        <View
          style={styles.dots}
          accessible
          accessibilityLabel={`Stop ${step + 1} of ${TOUR_STEPS}`}
        >
          {TOUR.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i < step && styles.dotDone, i === step && styles.dotNow]}
            />
          ))}
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>
            <Text style={styles.count}>
              {step + 1}/{TOUR_STEPS}
              {"  "}
            </Text>
            {stop.label}
          </Text>
          <Pressable
            testID="tour-next"
            accessibilityRole="button"
            accessibilityLabel={next ? `Next: ${next.label}` : "Finish the tour"}
            hitSlop={6}
            onPress={() => {
              haptics.tap();
              stopSpeaking();
              router.replace(tourHref(step + 1));
            }}
            style={({ pressed }) => [styles.next, pressed && styles.pressed]}
          >
            <Text style={styles.nextText}>{next ? "Next" : "Finish"}</Text>
            <Icon name="play" size={18} color="#FFFFFF" />
          </Pressable>
        </View>
        <Text style={styles.why}>{stop.why}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    gap: 4,
    ...shadow.card,
    borderWidth: 2,
    borderColor: yemen.clay,
  },
  dots: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 2 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: yemen.paneEmpty },
  dotDone: { backgroundColor: yemen.green },
  dotNow: { width: 18, backgroundColor: yemen.clay },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  label: { flex: 1, fontSize: 16, fontWeight: "900", color: yemen.ink },
  count: { color: yemen.clay },
  why: { fontSize: 13.5, lineHeight: 19, color: yemen.inkSoft },
  next: {
    minHeight: 40,
    borderRadius: 20,
    backgroundColor: yemen.clay,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
  },
  nextText: { fontSize: 15, fontWeight: "900", color: "#FFFFFF" },
  pressed: { opacity: 0.8 },
});
