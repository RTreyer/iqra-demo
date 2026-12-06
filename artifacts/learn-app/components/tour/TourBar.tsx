/**
 * The demo tour's bar above a stop (content/tour.ts): which stop of how many, what the visitor
 * sees and why it matters, the voice switch (off by default, Hudhud's words are shown as text)
 * and a way to skip to the next stop.
 */

import { router } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";

import { Icon } from "@/components/world/Icon";
import { TOUR, TOUR_STEPS, tourHref } from "@/content/tour";
import { useSettings } from "@/context/SettingsContext";
import * as haptics from "@/lib/haptics";
import { stopSpeaking } from "@/lib/speech";
import { shadow, yemen } from "@/theme/tokens";

/** Switches Hudhud's voice on and off for the whole tour (the parents' switch of the app). */
export function VoiceSwitch({ light = false }: { light?: boolean }) {
  const { settings, update } = useSettings();
  const on = settings.sound;
  return (
    <Pressable
      testID="tour-voice"
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      accessibilityLabel={on ? "Voice on. Tap to turn it off" : "Voice off. Tap to turn it on"}
      hitSlop={6}
      onPress={() => {
        haptics.tap();
        if (on) stopSpeaking();
        update({ sound: !on });
      }}
      style={({ pressed }) => [styles.voice, light && styles.voiceLight, pressed && styles.pressed]}
    >
      <Icon
        name={on ? "speaker" : "speakerOff"}
        size={20}
        color={on ? yemen.green : yemen.inkSoft}
      />
      <Text style={[styles.voiceText, on && styles.voiceOn]}>{on ? "Voice on" : "Voice off"}</Text>
    </Pressable>
  );
}

/** Below this window height the bar is one slim line, without the explanation. */
const SLIM_BELOW = 760;

/** About how tall the bar is with its margin: the lesson below lays itself out for the rest. */
export function useTourBarHeight(): number {
  return useWindowDimensions().height < SLIM_BELOW ? 52 : 100;
}

export function TourBar({ step }: { step: number }) {
  const slim = useWindowDimensions().height < SLIM_BELOW;
  const stop = TOUR[step];
  if (!stop) return null;
  const skip = (
    <Pressable
      testID="tour-skip"
      accessibilityRole="button"
      accessibilityLabel="Skip to the next stop"
      hitSlop={6}
      onPress={() => {
        haptics.tap();
        stopSpeaking();
        router.replace(tourHref(step + 1));
      }}
      style={({ pressed }) => [styles.skip, pressed && styles.pressed]}
    >
      <Text style={styles.skipText}>Skip ›</Text>
    </Pressable>
  );
  if (slim)
    return (
      <View style={[styles.bar, styles.top]} testID="tour-bar">
        <Text style={[styles.label, styles.slimLabel]} numberOfLines={1}>
          <Text style={styles.count}>
            {step + 1}/{TOUR_STEPS}
            {"  "}
          </Text>
          {stop.label}
        </Text>
        <VoiceSwitch />
        {skip}
      </View>
    );
  return (
    <View style={styles.bar} testID="tour-bar">
      <View style={styles.top}>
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
        <VoiceSwitch />
        {skip}
      </View>
      <Text style={styles.label} numberOfLines={1}>
        <Text style={styles.count}>
          {step + 1}/{TOUR_STEPS}
          {"  "}
        </Text>
        {stop.label}
      </Text>
      <Text style={styles.why} numberOfLines={2}>
        {stop.why}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    marginHorizontal: 12,
    marginBottom: 6,
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 9,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    gap: 2,
    ...shadow.card,
  },
  top: { flexDirection: "row", alignItems: "center", gap: 8 },
  dots: { flex: 1, flexDirection: "row", alignItems: "center", gap: 4 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: yemen.paneEmpty },
  dotDone: { backgroundColor: yemen.green },
  dotNow: { width: 18, backgroundColor: yemen.clay },
  voice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    height: 30,
    borderRadius: 15,
    backgroundColor: yemen.sandLight,
  },
  voiceLight: { backgroundColor: "#FFFFFF", ...shadow.card },
  voiceText: { fontSize: 12, fontWeight: "700", color: yemen.inkSoft },
  voiceOn: { color: yemen.green },
  skip: { height: 30, paddingHorizontal: 8, justifyContent: "center" },
  skipText: { fontSize: 13, fontWeight: "800", color: yemen.clay },
  pressed: { opacity: 0.6 },
  label: { marginTop: 4, fontSize: 15, fontWeight: "800", color: yemen.ink },
  slimLabel: { flex: 1, marginTop: 0 },
  count: { color: yemen.clay },
  why: { fontSize: 12.5, lineHeight: 17, color: yemen.inkSoft },
});
