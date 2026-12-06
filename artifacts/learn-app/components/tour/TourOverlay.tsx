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
import { shadow, touchTarget, yemen } from "@/theme/tokens";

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
      <View style={[styles.card, { marginBottom: pad.bottom }]}>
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
        <Text style={styles.label}>
          <Text style={styles.count}>
            {step + 1}/{TOUR_STEPS}
            {"  "}
          </Text>
          {stop.label}
        </Text>
        <Text style={styles.why}>{stop.why}</Text>
        <Pressable
          testID="tour-next"
          accessibilityRole="button"
          accessibilityLabel={next ? `Next: ${next.label}` : "Finish the tour"}
          onPress={() => {
            haptics.tap();
            stopSpeaking();
            router.replace(tourHref(step + 1));
          }}
          style={({ pressed }) => [styles.next, pressed && styles.pressed]}
        >
          <Text style={styles.nextText} numberOfLines={1}>
            {next ? `Next: ${next.label}` : "Finish the tour"}
          </Text>
          <Icon name="play" size={22} color="#FFFFFF" />
        </Pressable>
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
    padding: 14,
    paddingTop: 12,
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
  label: { fontSize: 17, fontWeight: "900", color: yemen.ink },
  count: { color: yemen.clay },
  why: { fontSize: 14, lineHeight: 20, color: yemen.inkSoft },
  next: {
    marginTop: 8,
    minHeight: touchTarget,
    borderRadius: 24,
    backgroundColor: yemen.clay,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
  },
  nextText: { fontSize: 16, fontWeight: "900", color: "#FFFFFF", flexShrink: 1 },
  pressed: { opacity: 0.8 },
});
