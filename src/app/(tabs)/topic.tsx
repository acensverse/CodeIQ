import { useAuth } from "@clerk/clerk-expo";
import Feather from "@expo/vector-icons/Feather";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { router, Stack, useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useState } from "react";
import { Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import Animated, { FadeInDown, SlideInDown, SlideOutDown } from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import Slider from "@react-native-community/slider";
import { useTheme } from "../../context/ThemeContext";
import { getTopicTarget, getUserStats, updateTarget, UserStats } from "../../services/statsService";

type Topic = {
  id: string;
  name: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  iconColor: string;
};

const TOPICS: Topic[] = [
  { id: "python", name: "Python", icon: "language-python", iconColor: "#eab308" },
  { id: "javascript", name: "JavaScript", icon: "language-javascript", iconColor: "#f59e0b" },
  { id: "java", name: "Java", icon: "language-java", iconColor: "#ef4444" },
  { id: "datastructures", name: "Data Structures", icon: "xml", iconColor: "#10b981" },
  { id: "oops", name: "OOPS", icon: "cube-outline", iconColor: "#a855f7" },
  { id: "dbms", name: "DBMS", icon: "database-outline", iconColor: "#3b82f6" },
  { id: "complexity", name: "Space & Time", icon: "chart-bell-curve", iconColor: "#06b6d4" },
  { id: "algorithms", name: "Algorithms", icon: "graph-outline", iconColor: "#ef4444" },
  { id: "os", name: "Operating System", icon: "monitor", iconColor: "#06b6d4" },
  { id: "cn", name: "Computer Networks", icon: "lan", iconColor: "#f97316" },
];

const MODES = [
  { id: "practice", label: "Practice", sub: "Learn freely", icon: "file-document-outline" as const, color: "#8b5cf6" },
  { id: "timed", label: "Timed Test", sub: "Speed challenge", icon: "timer-outline" as const, color: "#3b82f6" },
  { id: "mock", label: "Mock Test", sub: "Exam simulation", icon: "trophy-outline" as const, color: "#10b981" },
];

const DIFFICULTIES = [
  { id: "Easy", color: "#10b981" },
  { id: "Medium", color: "#f59e0b" },
  { id: "Hard", color: "#ef4444" },
  { id: "Pro", color: "#8b5cf6" },
];

const AI_QUIZ_MODES = [
  { route: "/ai-from-topic" as const, label: "From Topic / Prompt", description: "Enter any topic and AI will create a quiz", icon: "comment-text-outline" as const, color: "#a855f7", iconBg: "rgba(168,85,247,0.15)", borderColor: "rgba(168,85,247,0.35)" },
  { route: "/ai-upload-notes" as const, label: "Upload Notes / File", description: "Upload PDF, Doc, Image or Notes", icon: "tray-arrow-up" as const, color: "#3b82f6", iconBg: "rgba(59,130,246,0.15)", borderColor: "rgba(59,130,246,0.35)" },
  { route: "/ai-weak-areas" as const, label: "From Weak Areas", description: "AI will create quiz on your weak topics", icon: "target" as const, color: "#f97316", iconBg: "rgba(249,115,22,0.15)", borderColor: "rgba(249,115,22,0.35)" },
  { route: "/ai-mix" as const, label: "AI Mix (Smart Blend)", description: "AI will mix questions across topics", icon: "auto-fix" as const, color: "#22c55e", iconBg: "rgba(34,197,94,0.15)", borderColor: "rgba(34,197,94,0.35)" },
];

export default function TopicScreen() {
  const { c, isDark } = useTheme();
  const { userId } = useAuth();
  const insets = useSafeAreaInsets();

  const [selectedTopic, setSelectedTopic] = useState("python");
  const [selectedMode, setSelectedMode] = useState("timed");
  const [selectedDifficulty, setSelectedDifficulty] = useState("Medium");
  const [stats, setStats] = useState<UserStats | null>(null);
  const [isViewAllModalVisible, setIsViewAllModalVisible] = useState(false);
  const [isAiModeModalVisible, setIsAiModeModalVisible] = useState(false);

  const loadStats = useCallback(async () => {
    if (!userId) return;
    const s = await getUserStats(userId);
    setStats(s);
  }, [userId]);

  useFocusEffect(useCallback(() => { loadStats(); }, [loadStats]));

  const topicName = TOPICS.find((t) => t.id === selectedTopic)?.name || selectedTopic;
  const modeName = MODES.find((m) => m.id === selectedMode)?.label || selectedMode;
  const cardBg = isDark ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.65)";
  const goalNumber = stats ? getTopicTarget(stats, selectedTopic) : 50;
  const [localGoal, setLocalGoal] = useState(goalNumber);
  const bottomNavHeight = 88;
  const bottomPad = bottomNavHeight + insets.bottom + 8;

  useEffect(() => {
    setLocalGoal(goalNumber);
  }, [selectedTopic, goalNumber]);

  const syncGoal = async (value: number) => {
    if (!userId || !stats) return;
    const prev = stats;
    const next = Math.max(1, Math.round(value));
    setStats({ ...stats, targets: { ...(stats.targets || {}), [selectedTopic]: next } });
    try {
      const synced = await updateTarget(userId, selectedTopic, next);
      setStats(synced);
    } catch {
      setStats(prev);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={["top"]}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style={c.statusBar} />

      <View className="absolute top-[10%] left-[-18%] w-72 h-72 bg-blue-600/30 rounded-full blur-[100px]" />
      <View className="absolute bottom-[20%] right-[-12%] w-80 h-80 bg-purple-600/20 rounded-full blur-[100px]" />

      <ScrollView
        scrollEnabled={false}
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 6, paddingBottom: bottomPad }}
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(400)} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <View>
            <Text style={{ color: c.text, fontSize: 36, fontWeight: "900", lineHeight: 36 }}>Quiz</Text>
            <Text style={{ color: c.textSub, fontSize: 13, fontWeight: "700", marginTop: 2 }}>Practice. Test. Improve.</Text>
          </View>
          <TouchableOpacity style={{ width: 46, height: 46, borderRadius: 16, borderWidth: 1, borderColor: c.accentBorder, alignItems: "center", justifyContent: "center", backgroundColor: c.accentBg }}>
            <MaterialCommunityIcons name="history" size={20} color={c.accent} />
          </TouchableOpacity>
        </Animated.View>

        {/* AI Quiz Builder Hero */}
        <Animated.View entering={FadeInDown.delay(40).duration(400)} style={{ marginBottom: 11 }}>
          <LinearGradient colors={["#060a27", "#120f3a", "#22134f"]} style={{ borderRadius: 20, borderWidth: 1, borderColor: "rgba(147,112,255,0.48)", padding: 18, overflow: "hidden" }}>
            <View style={{ position: "absolute", right: -48, top: -36, width: 210, height: 210, borderRadius: 105, borderWidth: 1, borderColor: "rgba(167,139,250,0.2)", backgroundColor: "rgba(76,29,149,0.2)" }} />
            <View style={{ position: "absolute", right: -12, bottom: 6, width: 142, height: 118, borderRadius: 20, alignItems: "center", justifyContent: "center" }}>
              <View style={{ width: 84, height: 14, borderRadius: 999, backgroundColor: "rgba(192,132,252,0.32)", marginTop: 62, shadowColor: "#a855f7", shadowOpacity: 0.6, shadowRadius: 9 }} />
              <View style={{ position: "absolute", bottom: 20, width: 116, height: 44, borderRadius: 22, borderWidth: 2, borderColor: "rgba(167,139,250,0.5)", backgroundColor: "rgba(76,29,149,0.3)" }} />
              <View style={{ position: "absolute", bottom: 47, right: 14, width: 66, height: 88, borderRadius: 16, borderWidth: 1, borderColor: "rgba(167,139,250,0.56)", backgroundColor: "rgba(99,102,241,0.5)", transform: [{ rotate: "14deg" }], alignItems: "center", justifyContent: "center" }}>
                <MaterialCommunityIcons name="text-box-outline" size={30} color="#ddd6fe" />
              </View>
              <View style={{ position: "absolute", bottom: 47, right: 60, width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(139,92,246,0.95)", borderWidth: 1, borderColor: "rgba(216,180,254,0.9)", alignItems: "center", justifyContent: "center" }}>
                <MaterialCommunityIcons name="check-bold" size={19} color="#ede9fe" />
              </View>
            </View>

            <View style={{ width: "64%" }}>
                <View style={{ alignSelf: "flex-start", paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, backgroundColor: "rgba(76,29,149,0.5)", marginBottom: 10, flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <MaterialCommunityIcons name="star-four-points" size={12} color="#ddd6fe" />
                  <Text style={{ color: "#ddd6fe", fontWeight: "600", fontSize: 12 }}>AI POWERED</Text>
                </View>
              <Text style={{ color: "#f8fafc", fontSize: 28, fontWeight: "900", lineHeight: 30 }}>
                AI Quiz <Text style={{ color: "#8b5cf6" }}>Builder</Text>
              </Text>
              <Text style={{ color: "rgba(226,232,240,0.9)", fontSize: 13, lineHeight: 18, marginTop: 7, marginBottom: 10 }}>
                Generate quizzes from topics, notes, files or focus on your weak areas.
              </Text>
            </View>

            <View>
              <TouchableOpacity onPress={() => setIsAiModeModalVisible(true)} style={{ alignSelf: "flex-start" }}>
                <LinearGradient colors={["#2ea8ff", "#8b5cf6", "#ec4899"]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={{ borderRadius: 999, paddingVertical: 10, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Text style={{ color: "#fff", fontSize: 14, fontWeight: "900" }}>Generate AI Quiz</Text>
                  <Feather name="chevron-right" size={14} color="#fff" />
                </LinearGradient>
              </TouchableOpacity>
              <View style={{ marginTop: 10, flexDirection: "row", gap: 8, alignSelf: "flex-start" }}>
                <View style={{ borderRadius: 999, borderWidth: 1, borderColor: "rgba(148,163,184,0.25)", backgroundColor: "rgba(15,23,42,0.45)", paddingVertical: 6, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <MaterialCommunityIcons name="brain" size={11} color="#a78bfa" />
                  <Text style={{ color: "#e2e8f0", fontSize: 11, fontWeight: "800" }}>Smart</Text>
                </View>
                <View style={{ borderRadius: 999, borderWidth: 1, borderColor: "rgba(148,163,184,0.25)", backgroundColor: "rgba(15,23,42,0.45)", paddingVertical: 6, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <MaterialCommunityIcons name="bullseye" size={10} color="#8b5cf6" />
                  <Text style={{ color: "#e2e8f0", fontSize: 11, fontWeight: "800" }}>Adaptive</Text>
                </View>
                <View style={{ borderRadius: 999, borderWidth: 1, borderColor: "rgba(148,163,184,0.25)", backgroundColor: "rgba(15,23,42,0.45)", paddingVertical: 6, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <MaterialCommunityIcons name="lightning-bolt" size={10} color="#f59e0b" />
                  <Text style={{ color: "#e2e8f0", fontSize: 11, fontWeight: "800" }}>Instant</Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Choose Topic */}
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <Text style={{ color: c.text, fontSize: 16, fontWeight: "800" }}>Choose Topic</Text>
          <TouchableOpacity onPress={() => setIsViewAllModalVisible(true)}><Text style={{ color: c.accent, fontWeight: "700", fontSize: 14 }}>View all</Text></TouchableOpacity>
        </View>

        {/* Topic Pills (horizontal scroll) */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
          <View style={{ flexDirection: "row", gap: 10 }}>
            {TOPICS.map((t) => {
              const active = selectedTopic === t.id;
              return (
                <TouchableOpacity key={t.id} onPress={() => setSelectedTopic(t.id)} style={{ borderRadius: 16, borderWidth: 1, borderColor: active ? c.accent : c.border, overflow: "hidden" }}>
                  <BlurView intensity={28} tint={isDark ? "dark" : "light"} style={{ padding: 12, flexDirection: "row", alignItems: "center", backgroundColor: cardBg }}>
                    <View style={{ width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(45,26,6,0.08)" }}>
                      <MaterialCommunityIcons name={t.icon} size={20} color={t.iconColor} />
                    </View>
                    <Text style={{ color: c.text, fontWeight: "700", fontSize: 14, marginLeft: 12, flex: 1 }}>{t.name}</Text>
                  </BlurView>
                </TouchableOpacity>
              );
            })}
                  </View>
            </ScrollView>



        {/* Select Mode */}
        <Text style={{ color: c.text, fontSize: 16, fontWeight: "800", marginBottom: 6 }}>Select Mode</Text>
        <View style={{ flexDirection: "row", gap: 10, marginBottom: 10 }}>
          {MODES.map((m) => {
            const active = selectedMode === m.id;
            return (
              <TouchableOpacity key={m.id} onPress={() => setSelectedMode(m.id)} style={{ flex: 1, borderRadius: 18, borderWidth: 1.5, borderColor: active ? c.accent : c.border, overflow: "hidden" }}>
                <BlurView intensity={28} tint={isDark ? "dark" : "light"} style={{ paddingVertical: 10, paddingHorizontal: 10, backgroundColor: cardBg }}>
                  <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: `${m.color}22`, alignItems: "center", justifyContent: "center", marginBottom: 6, alignSelf: "center" }}>
                    <MaterialCommunityIcons name={m.icon} size={26} color={m.color} />
                  </View>
                  <Text style={{ color: c.text, textAlign: "center", fontSize: 14, fontWeight: "800" }}>{m.label}</Text>
                  <Text style={{ color: c.textSub, textAlign: "center", fontSize: 11, marginTop: 2 }}>{m.sub}</Text>
                </BlurView>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Difficulty */}
        <Text style={{ color: c.text, fontSize: 16, fontWeight: "800", marginBottom: 6 }}>Difficulty</Text>
        <View style={{ flexDirection: "row", gap: 10, marginBottom: 8 }}>
          {DIFFICULTIES.map((d) => {
            const active = selectedDifficulty === d.id;
            return (
              <TouchableOpacity key={d.id} onPress={() => setSelectedDifficulty(d.id)} style={{ flex: 1, borderRadius: 16, borderWidth: 1, borderColor: active ? d.color : c.border, overflow: "hidden" }}>
                <BlurView intensity={28} tint={isDark ? "dark" : "light"} style={{ paddingVertical: 14, flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: cardBg }}>
                  <Text style={{ color: c.text, fontWeight: "700", fontSize: 14 }}>{d.id}</Text>
                </BlurView>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Goal Target — Slider */}
        {userId && stats ? (
          <BlurView intensity={28} tint={isDark ? "dark" : "light"} style={{ borderRadius: 18, borderWidth: 1, borderColor: c.border, overflow: "hidden", backgroundColor: cardBg, padding: 15, marginBottom: 8 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flexShrink: 0 }}>
                <MaterialCommunityIcons name="target" size={18} color="#f59e0b" />
                <Text style={{ color: c.text, fontSize: 15, fontWeight: "800" }}>Goal</Text>
              </View>
              <Text style={{ color: c.accent, fontSize: 18, fontWeight: "900", minWidth: 28, textAlign: "center", flexShrink: 0 }}>{localGoal}</Text>
              <Slider
                style={{ flex: 1, height: 32 }}
                minimumValue={1}
                maximumValue={100}
                step={1}
                value={localGoal}
                onValueChange={(v) => setLocalGoal(Math.round(v))}
                onSlidingComplete={(v) => syncGoal(v)}
                minimumTrackTintColor={c.accent}
                maximumTrackTintColor={c.border}
                thumbTintColor={c.accent}
              />
            </View>
          </BlurView>
        ) : null}

        {/* Start Quiz Button */}
        <TouchableOpacity activeOpacity={0.9} onPress={() => {
    router.push(`/quiz?topic=${selectedTopic}&difficulty=${selectedDifficulty}&mode=${selectedMode}&goal=${goalNumber}`);
  }}>
          <LinearGradient colors={[c.accent, c.accentSoft]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={{ borderRadius: 18, paddingVertical: 12, paddingHorizontal: 12, flexDirection: "row", alignItems: "center" }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", marginRight: 12 }}>
              <MaterialCommunityIcons name="play" size={24} color={c.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: "#fff", fontWeight: "900", fontSize: 18 }}>Start Quiz</Text>
              <Text style={{ color: "rgba(255,255,255,0.9)", fontSize: 12, marginTop: 2 }}>
                {topicName} {"\u2022"} {modeName} {"\u2022"} {selectedDifficulty} {"\u2022"} Goal {goalNumber}
              </Text>
            </View>
            <Feather name="chevron-right" size={22} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>

      {/* AI Quiz Mode Bottom Sheet */}
      <Modal visible={isAiModeModalVisible} transparent animationType="fade" onRequestClose={() => setIsAiModeModalVisible(false)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.75)", justifyContent: "flex-end" }}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setIsAiModeModalVisible(false)} />
          <Animated.View entering={SlideInDown.duration(400).springify()} exiting={SlideOutDown.duration(300)} style={{ backgroundColor: isDark ? "#0c0f1a" : "#ffffff", borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: 1, borderColor: isDark ? "rgba(255,255,255,0.08)" : c.border, borderBottomWidth: 0, paddingTop: 20, paddingHorizontal: 20, paddingBottom: 36 }}>
            <Text style={{ color: c.text, fontSize: 22, fontWeight: "800", marginBottom: 8 }}>Create Quiz With AI</Text>
            <Text style={{ color: c.textMuted, fontSize: 13, marginBottom: 16 }}>Choose how you want to generate your quiz</Text>
            <View style={{ borderRadius: 20, borderWidth: 1, borderColor: isDark ? "rgba(255,255,255,0.08)" : c.border, overflow: "hidden", backgroundColor: isDark ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.9)" }}>
              {AI_QUIZ_MODES.map((item, index) => (
                <View key={item.route}>
                  <TouchableOpacity activeOpacity={0.85} onPress={() => { setIsAiModeModalVisible(false); router.push(item.route); }} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 16, paddingHorizontal: 14 }}>
                    <View style={{ width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: item.iconBg, borderWidth: 1, borderColor: item.borderColor, marginRight: 14 }}>
                      <MaterialCommunityIcons name={item.icon} size={24} color={item.color} />
                    </View>
                    <View style={{ flex: 1, paddingRight: 8 }}>
                      <Text style={{ color: c.text, fontSize: 15, fontWeight: "800", marginBottom: 4 }}>{item.label}</Text>
                      <Text style={{ color: c.textMuted, fontSize: 12 }}>{item.description}</Text>
                    </View>
                    <Feather name="chevron-right" size={20} color={c.textMuted} />
                  </TouchableOpacity>
                  {index < AI_QUIZ_MODES.length - 1 ? <View style={{ height: 1, backgroundColor: isDark ? "rgba(255,255,255,0.08)" : c.border, marginLeft: 76 }} /> : null}
                </View>
              ))}
            </View>
          </Animated.View>
        </View>
      </Modal>

      {/* View All Topics Bottom Sheet */}
      <Modal visible={isViewAllModalVisible} transparent animationType="fade" onRequestClose={() => setIsViewAllModalVisible(false)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.75)", justifyContent: "flex-end" }}>
          <TouchableOpacity style={{ flex: 0.3 }} activeOpacity={1} onPress={() => setIsViewAllModalVisible(false)} />
          <Animated.View entering={SlideInDown.duration(400).springify()} exiting={SlideOutDown.duration(300)} style={{ flex: 1, backgroundColor: isDark ? "#0c0f1a" : "#ffffff", borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: 1, borderColor: isDark ? "rgba(255,255,255,0.08)" : c.border, borderBottomWidth: 0, paddingTop: 20, paddingHorizontal: 20, paddingBottom: 36, maxHeight: "92%" }}>
            <Text style={{ color: c.textMuted, fontSize: 13, marginBottom: 14 }}>Choose a topic to practice</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                {TOPICS.map((t) => {
                  const active = selectedTopic === t.id;
                  return (
                    <TouchableOpacity key={t.id} onPress={() => { setSelectedTopic(t.id); setIsViewAllModalVisible(false); }} style={{ width: "48%", borderRadius: 16, borderWidth: 1, borderColor: active ? c.accent : c.border, overflow: "hidden" }}>
                      <BlurView intensity={28} tint={isDark ? "dark" : "light"} style={{ padding: 12, flexDirection: "row", alignItems: "center", backgroundColor: cardBg }}>
                        <View style={{ width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(45,26,6,0.08)" }}>
                          <MaterialCommunityIcons name={t.icon} size={20} color={t.iconColor} />
                        </View>
                        <Text style={{ color: c.text, fontWeight: "700", fontSize: 14, marginLeft: 12, flex: 1 }}>{t.name}</Text>
                      </BlurView>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
