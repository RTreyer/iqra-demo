/**
 * End of the demo tour: the stars and stickers the visitor collected, what the tour did not
 * show, and the way into the full app.
 */

import { router } from "expo-router";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { ScreenBackground } from "@/components/ScreenBackground";
import { Hudhud } from "@/components/world/Hudhud";
import { Icon, StarIcon, type IconName } from "@/components/world/Icon";
import { StickerArt } from "@/components/world/StickerArt";
import { useProgress } from "@/context/ProgressContext";
import { useScreenPadding } from "@/hooks/useScreenPadding";
import * as haptics from "@/lib/haptics";
import { STICKERS, stickersEarned } from "@/lib/stickers";
import { shadow, touchTarget, yemen } from "@/theme/tokens";

const NOT_SHOWN: readonly { icon: IconName; title: string; text: string }[] = [
  {
    icon: "book",
    title: "323 lessons",
    text: "Arabic and maths of grade 1, built from the official Yemeni school books.",
  },
  {
    icon: "check",
    title: "Works offline",
    text: "After the first visit the whole app is on the phone. Try flight mode.",
  },
  {
    icon: "replay",
    title: "Mistakes come back",
    text: "A daily review brings back what a child got wrong, later what it knows.",
  },
  {
    icon: "heart",
    title: "One phone, several children",
    text: "Each child has a profile. Parents see progress per subject behind a PIN.",
  },
];

export default function TourEnd() {
  const pad = useScreenPadding();
  const { progress } = useProgress();
  const stars = progress.totalStars;
  const stickers = STICKERS.slice(0, stickersEarned(stars));

  return (
    <ScreenBackground style={[styles.screen, { paddingTop: pad.top + 8 }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: pad.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero} testID="tour-end">
          <Hudhud size={110} pose="cheer" hop />
          <Text style={styles.title}>Well done!</Text>
          <Text style={styles.lead}>
            You just did what a first grader in Yemen does with Iqra, alone and without reading.
          </Text>
        </View>

        <View style={styles.rewards}>
          <View style={styles.reward} accessible accessibilityLabel={`${stars} stars`}>
            <StarIcon size={40} />
            <Text style={styles.rewardNumber}>{stars}</Text>
            <Text style={styles.rewardLabel}>stars</Text>
          </View>
          {stickers.length ? (
            <View style={styles.reward}>
              <View style={styles.stickers}>
                {stickers.map((s) => (
                  <StickerArt key={s.id} id={s.id} size={44} />
                ))}
              </View>
              <Text style={styles.rewardLabel}>
                {stickers.length === 1 ? "sticker from Yemen" : "stickers from Yemen"}
              </Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.kicker}>WHAT THE TOUR DID NOT SHOW</Text>
        <View style={styles.list}>
          {NOT_SHOWN.map((item) => (
            <View key={item.title} style={styles.item}>
              <View style={styles.itemIcon}>
                <Icon name={item.icon} size={20} color={yemen.clay} />
              </View>
              <View style={styles.itemText}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemBody}>{item.text}</Text>
              </View>
            </View>
          ))}
        </View>

        <Pressable
          testID="tour-explore"
          accessibilityRole="button"
          accessibilityLabel="Explore the full app"
          onPress={() => {
            haptics.success();
            router.replace("/");
          }}
          style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
        >
          <Icon name="home" size={24} color="#FFFFFF" />
          <Text style={styles.primaryText}>Explore the full app</Text>
        </Pressable>
        <Pressable
          testID="tour-again"
          accessibilityRole="button"
          accessibilityLabel="Start the tour again"
          onPress={() => {
            haptics.tap();
            router.replace("/tour");
          }}
          style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
        >
          <Icon name="replay" size={22} color={yemen.clay} />
          <Text style={styles.secondaryText}>Start the tour again</Text>
        </Pressable>
      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 22, gap: 14 },
  hero: { alignItems: "center", gap: 4 },
  title: { fontSize: 34, fontWeight: "900", color: yemen.ink, marginTop: 4 },
  lead: { fontSize: 15.5, lineHeight: 22, color: yemen.ink, textAlign: "center" },
  rewards: { flexDirection: "row", justifyContent: "center", gap: 12 },
  reward: {
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    minWidth: 120,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.92)",
    ...shadow.card,
  },
  rewardNumber: { fontSize: 26, fontWeight: "900", color: yemen.ink },
  rewardLabel: { fontSize: 13, fontWeight: "700", color: yemen.inkSoft },
  stickers: { flexDirection: "row", gap: 6 },
  kicker: { fontSize: 12, fontWeight: "900", letterSpacing: 1.5, color: yemen.clay, marginTop: 4 },
  list: {
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 18,
    padding: 14,
    gap: 12,
    ...shadow.card,
  },
  item: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  itemIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: yemen.sandLight,
    alignItems: "center",
    justifyContent: "center",
  },
  itemText: { flex: 1, gap: 1 },
  itemTitle: { fontSize: 15, fontWeight: "800", color: yemen.ink },
  itemBody: { fontSize: 13.5, lineHeight: 19, color: yemen.inkSoft },
  primary: {
    minHeight: touchTarget + 8,
    borderRadius: 28,
    backgroundColor: yemen.clay,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    ...shadow.card,
  },
  primaryText: { fontSize: 17, fontWeight: "900", color: "#FFFFFF" },
  secondary: {
    minHeight: touchTarget,
    borderRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  secondaryText: { fontSize: 15, fontWeight: "800", color: yemen.clay },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
});
