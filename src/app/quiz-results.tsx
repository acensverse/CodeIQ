import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useMemo } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";
import { useTheme } from "../context/ThemeContext";

export default function QuizResultsScreen() {
  const { c, isDark } = useTheme();
  const params = useLocalSearchParams<{
    mode?: string;
    total?: string;
    correct?: string;
    incorrect?: string;
    skipped?: string;
  }>();

  const total = Math.max(0, Number(params.total || "0"));
  const correct = Math.max(0, Number(params.correct || "0"));
  const incorrect = Math.max(0, Number(params.incorrect || "0"));
  const skipped = Math.max(0, Number(params.skipped || "0"));
  const scorePct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const xp = correct * 5;
  const isPractice = params.mode === "practice";

  const ringColors = useMemo<[string, string]>(() => {
    // Keep it consistent with your AI hero styling, but theme-aware.
    return isDark ? ["#a78bfa", "#f472b6"] : [c.accent, c.accentSoft];
  }, [isDark, c.accent, c.accentSoft]);

  const progressSize = 260;
  const progressStroke = 5;
  const progressRadius = (progressSize - progressStroke) / 2;
  const progressCircumference = 2 * Math.PI * progressRadius;
  const progressOffset = progressCircumference * (1 - Math.min(100, Math.max(0, scorePct)) / 100);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style={c.statusBar} />

      <View style={{ flex: 1, paddingHorizontal: 18, paddingTop: 18, paddingBottom: 18 }}>
        <View style={{ flex: 1, justifyContent: "center" }}>
          <Text style={{ color: c.text, fontSize: 26, fontWeight: "900", textAlign: "center" }}>
            Great Work!{" "}
            <Text style={{ color: c.accent }}>🎉</Text>
          </Text>
          <Text style={{ color: c.textSub, fontSize: 14, textAlign: "center", marginTop: 5 }}>
            You completed the quiz.
          </Text>

          <View style={{ alignItems: "center", marginTop: 18, marginBottom: 10 }}>
            <View
              style={{
                width: 250,
                height: 250,
                borderRadius: 999,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: '#fff',
              }}
            >
              {/* Outer progress ring */}
              <View style={{ position: "absolute", width: progressSize, height: progressSize }}>
                <Svg width={progressSize} height={progressSize} style={{ transform: [{ rotate: "-90deg" }] }}>
                  <Circle
                    cx={progressSize / 2}
                    cy={progressSize / 2}
                    r={progressRadius}
                    stroke={isDark ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.08)"}
                    strokeWidth={progressStroke}
                    fill="none"
                  />
                  <Circle
                    cx={progressSize / 2}
                    cy={progressSize / 2}
                    r={progressRadius}
                    stroke={ringColors[0]}
                    strokeWidth={progressStroke}
                    strokeLinecap="round"
                    strokeDasharray={`${progressCircumference} ${progressCircumference}`}
                    strokeDashoffset={progressOffset}
                    fill="none"
                  />
                </Svg>
              </View>

              <Text style={{ color: c.text, fontSize: 58, fontWeight: "900" }}>
                {correct}
                <Text style={{ color: c.textSub, fontSize: 22, fontWeight: "800" }}> / {total}</Text>
              </Text>
              <Text style={{ color: c.textSub, fontSize: 15, fontWeight: "700", marginTop: 2 }}>
                {scorePct}% Score
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
            <View style={{ flex: 1, borderRadius: 14, padding: 12, backgroundColor: isDark ? "rgba(0,0,0,0.18)" : "rgba(0,0,0,0.04)", borderWidth: 1, borderColor: c.border }}>
              <Text style={{ color: c.textSub, fontSize: 12, fontWeight: "700" }}>Correct</Text>
              <Text style={{ color: c.text, fontSize: 20, fontWeight: "900", marginTop: 6 }}>{correct}</Text>
            </View>
            <View style={{ flex: 1, borderRadius: 14, padding: 12, backgroundColor: isDark ? "rgba(0,0,0,0.18)" : "rgba(0,0,0,0.04)", borderWidth: 1, borderColor: c.border }}>
              <Text style={{ color: c.textSub, fontSize: 12, fontWeight: "700" }}>Incorrect</Text>
              <Text style={{ color: c.text, fontSize: 20, fontWeight: "900", marginTop: 6 }}>{incorrect}</Text>
            </View>
            <View style={{ flex: 1, borderRadius: 14, padding: 12, backgroundColor: isDark ? "rgba(0,0,0,0.18)" : "rgba(0,0,0,0.04)", borderWidth: 1, borderColor: c.border }}>
              <Text style={{ color: c.textSub, fontSize: 12, fontWeight: "700" }}>Skipped</Text>
              <Text style={{ color: c.text, fontSize: 20, fontWeight: "900", marginTop: 6 }}>{skipped}</Text>
            </View>
          </View>

          {!isPractice && (
            <View style={{ marginTop: 16, alignItems: "center" }}>
              <Text style={{ color: c.textSub, fontSize: 12, fontWeight: "800", letterSpacing: 0.6 }}>
                XP EARNED
              </Text>
              <Text style={{ color: "#fbbf24", fontSize: 22, fontWeight: "900", marginTop: 6 }}>
                +{xp} XP
              </Text>
            </View>
          )}
        </View>

        <View style={{ gap: 12, paddingBottom: 6 }}>
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => router.replace("/topic")}
            style={{
              borderRadius: 16,
              paddingVertical: 14,
              alignItems: "center",
              borderWidth: 1,
              borderColor: c.border,
              backgroundColor: c.accent,
            }}
          >
            <Text style={{ color: '#fff', fontSize: 15, fontWeight: "900" }}>Back to Home</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
