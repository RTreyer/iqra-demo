/**
 * The demo's first page, the start of the guided tour (content/tour.ts), for students and
 * teachers who try Iqra on their own phone: what Iqra is, how long the tour takes, and that
 * Hudhud's words are shown as text because the voice is off. The menus are English (the
 * explanation mode, lib/demoStart.ts), so every instruction and every Arabic word's meaning is
 * readable. The app's own home is app/home.tsx; the tour does not lead there.
 */

import { router } from "expo-router";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { ScreenBackground } from "@/components/ScreenBackground";
import { VoiceSwitch } from "@/components/tour/TourBar";
import { Hudhud } from "@/components/world/Hudhud";
import { Icon } from "@/components/world/Icon";
import { Skyline } from "@/components/world/Skyline";
import { TOUR_STEPS, TOUR_TASKS, tourHref } from "@/content/tour";
import { useScreenPadding } from "@/hooks/useScreenPadding";
import * as haptics from "@/lib/haptics";
import { shadow, touchTarget, yemen } from "@/theme/tokens";

export default function TourStart() {
  const pad = useScreenPadding();

  return (
    <ScreenBackground style={[styles.screen, { paddingTop: pad.top + 8 }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <Text style={styles.kicker}>DEMO TOUR</Text>
          <VoiceSwitch light />
        </View>
        <View style={styles.hero}>
          <Hudhud size={120} pose="cheer" hop bag={3} />
          <Text style={styles.title}>Iqra</Text>
          <Text style={styles.arabic}>أَقْرَأُ وَأَتَعَلَّمُ</Text>
          <Text style={styles.tagline}>A teacher in your pocket</Text>
        </View>

        <Text style={styles.lead}>
          For first graders in Yemen who have no school and cannot read yet. Hudhud the hoopoe
          explains every task, checks every answer and shows the way, in Arabic and offline.
        </Text>

        <View style={styles.facts}>
          <Fact
            icon="hand"
            text={`${TOUR_TASKS} tasks a child does, and how the app works around them`}
          />
          <Fact icon="play" text={`${TOUR_STEPS} short stops, about 3 minutes`} />
          <Fact icon="speakerOff" text="The voice is off: Hudhud’s words are shown in English" />
        </View>

        <Pressable
          testID="tour-start"
          accessibilityRole="button"
          accessibilityLabel="Start the tour"
          onPress={() => {
            haptics.success();
            router.push(tourHref(0));
          }}
          style={({ pressed }) => [styles.start, pressed && styles.pressed]}
        >
          <Icon name="play" size={30} color="#FFFFFF" />
          <Text style={styles.startText}>Start the tour</Text>
        </Pressable>

        <Text style={styles.footer}>Group 2 · Low Code Development Platforms · HSG 2026</Text>
      </ScrollView>
      <View pointerEvents="none" style={styles.skyline}>
        <Skyline />
      </View>
    </ScreenBackground>
  );
}

function Fact({ icon, text }: { icon: "hand" | "play" | "speakerOff"; text: string }) {
  return (
    <View style={styles.fact}>
      <View style={styles.factIcon}>
        <Icon name={icon} size={20} color={yemen.clay} />
      </View>
      <Text style={styles.factText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 22, paddingBottom: 150, gap: 14 },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  kicker: { fontSize: 12, fontWeight: "900", letterSpacing: 2, color: yemen.clay },
  hero: { alignItems: "center", gap: 2, marginTop: 4 },
  title: { fontSize: 44, fontWeight: "900", color: yemen.ink, marginTop: 6 },
  arabic: { fontSize: 20, fontWeight: "700", color: yemen.clayDeep },
  tagline: { fontSize: 17, fontWeight: "700", color: yemen.inkSoft, marginTop: 2 },
  lead: { fontSize: 15.5, lineHeight: 22, color: yemen.ink, textAlign: "center" },
  facts: {
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 18,
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 8,
    ...shadow.card,
  },
  fact: { flexDirection: "row", alignItems: "center", gap: 10 },
  factIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: yemen.sandLight,
    alignItems: "center",
    justifyContent: "center",
  },
  factText: { flex: 1, fontSize: 14, fontWeight: "600", color: yemen.ink },
  start: {
    minHeight: touchTarget + 12,
    borderRadius: 30,
    backgroundColor: yemen.clay,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 4,
    ...shadow.card,
  },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  startText: { fontSize: 19, fontWeight: "900", color: "#FFFFFF" },
  footer: { fontSize: 11.5, color: yemen.inkSoft, textAlign: "center" },
  skyline: { position: "absolute", left: 0, right: 0, bottom: 0, alignItems: "center" },
});
