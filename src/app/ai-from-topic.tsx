import { useAuth } from "@clerk/clerk-expo";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { LinearGradient } from "expo-linear-gradient";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Modal, Pressable, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";
import { generateBatchQuestions } from "../services/aiService";
import { setCachedQuestions } from "../services/questionCache";
import { buildFocusAreaSections, createSubtopicIfMissing, deleteSubtopicsByTopic, searchSubtopics, seedCoreSubtopics, getCoreSubtopicsLocal } from "../services/subtopicsService";
import { Subtopic } from "../types/topic";

const TOPICS = [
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

const QUESTION_OPTIONS = [5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

function PickerModal({ visible, title, options, selected, onSelect, onClose, c, isDark }: any) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable onPress={onClose} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", paddingHorizontal: 24 }}>
        <Pressable style={{ borderRadius: 16, borderWidth: 1, borderColor: c.border, backgroundColor: isDark ? c.bgAlt : "#fff", padding: 14 }}>
          <Text style={{ color: c.text, fontWeight: "800", fontSize: 16, marginBottom: 8 }}>{title}</Text>
          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 280 }}>
            {options.map((opt: any) => (
              <TouchableOpacity key={String(opt)} onPress={() => { onSelect(opt); onClose(); }} style={{ paddingVertical: 11, flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={{ color: selected === opt ? c.accent : c.text, fontWeight: "700" }}>{opt}</Text>
                {selected === opt ? <MaterialCommunityIcons name="check-circle" size={18} color={c.accent} /> : null}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export default function AiFromTopicScreen() {
  const { c, isDark } = useTheme();
  const { userId } = useAuth();
  const params = useLocalSearchParams<{ topic?: string; subtopic?: string }>();
  const [pillTopic, setPillTopic] = useState<string>(params.topic || "python");
  const [customTopic, setCustomTopic] = useState("");
  const [selectedSubtopic, setSelectedSubtopic] = useState<string | null>(params.subtopic || null);
  const [focusAreaSections, setFocusAreaSections] = useState<{ heading: string; subtopics: Subtopic[] }[]>([]);
  const [aiFilter, setAiFilter] = useState<"all" | "beginner" | "intermediate" | "advanced" | "core">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Subtopic[]>([]);
  const [coreSubtopics, setCoreSubtopics] = useState<Subtopic[]>([]);
  const [questionCount, setQuestionCount] = useState(10);
  const [showQ, setShowQ] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [focusAreasLoading, setFocusAreasLoading] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const searchInputRef = useRef<TextInput>(null);

  useEffect(() => {
    setSelectedSubtopic(pillTopic === params.topic ? (params.subtopic || null) : null);
    setFocusAreasLoading(true);
    buildFocusAreaSections(pillTopic).then((sections) => { setFocusAreaSections(sections); setFocusAreasLoading(false); });
    setCoreSubtopics(getCoreSubtopicsLocal(pillTopic));
    seedCoreSubtopics(pillTopic);
  }, [pillTopic]);

  const refreshFocusAreas = useCallback((force = false) => {
    buildFocusAreaSections(pillTopic, force).then((sections) => { setFocusAreaSections(sections); setFocusAreasLoading(false); });
  }, [pillTopic]);

  const cardBg = isDark ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.95)";
  const topicSlug = pillTopic || "python";
  const subtopicSlug = selectedSubtopic;
  const promptTopic = subtopicSlug
    ? `${TOPICS.find((t) => t.id === topicSlug)?.name || topicSlug}: ${customTopic.trim() || subtopicSlug.replace(/-/g, " ")}`
    : customTopic.trim() || TOPICS.find((t) => t.id === topicSlug)?.name || topicSlug;
  const visualTopic = customTopic.trim() ? null : topicSlug;

  const handleGenerate = async () => {
    if (generating) return;
    setGenerating(true);
    setProgress(0);

    try {
      const questions = await generateBatchQuestions(
        topicSlug,
        "Medium",
        questionCount,
        userId || undefined,
        setProgress,
        subtopicSlug,
      );

      if (questions.length === 0) {
        console.error("No questions generated");
        setGenerating(false);
        return;
      }

      setCachedQuestions(questions, { topicSlug, subtopicSlug });
      const subtopicParam = subtopicSlug ? `&subtopic=${encodeURIComponent(subtopicSlug)}` : "";
      router.push(`/quiz?topic=${encodeURIComponent(topicSlug)}&difficulty=Medium&mode=practice&goal=${questions.length}&aiSession=true${subtopicParam}`);
    } catch (e: any) {
      console.error("Generation failed:", e);
    }

    setGenerating(false);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={["top"]}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style={c.statusBar} />

      <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 18 }}>

          {/* Fixed Header: Focus Area Headline + Search */}
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4, marginBottom: showSearch ? 8 : 6 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: c.accentBg, borderWidth: 1, borderColor: c.accentBorder, alignItems: "center", justifyContent: "center" }}>
                <MaterialCommunityIcons name="target" size={18} color={c.accent} />
              </View>
              <View>
                <Text style={{ color: c.text, fontSize: 20, fontWeight: "900" }}>Focus Area</Text>
                <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: "600", marginTop: 1 }}>Pick a topic & drill into subtopics</Text>
              </View>
            </View>
            {!showSearch && (
              <TouchableOpacity onPress={() => { setShowSearch(true); setTimeout(() => searchInputRef.current?.focus(), 100); }} style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: cardBg, borderWidth: 1, borderColor: c.border, alignItems: "center", justifyContent: "center" }}>
                <MaterialCommunityIcons name="magnify" size={18} color={c.text} />
              </TouchableOpacity>
            )}
          </View>

          {/* Fixed Inline Search (toggled) */}
          {showSearch && (
            <View style={{ marginBottom: 10 }}>
              <View style={{ flexDirection: "row", alignItems: "center", borderRadius: 12, borderWidth: 1, borderColor: c.accent, paddingHorizontal: 10, backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)" }}>
                <MaterialCommunityIcons name="magnify" size={16} color={c.accent} />
                <TextInput
                  ref={searchInputRef}
                  value={searchQuery}
                  onChangeText={(t) => { setSearchQuery(t); searchSubtopics(topicSlug, t).then(setSearchResults); }}
                  placeholder="Search subtopics..."
                  placeholderTextColor={c.textMuted}
                  style={{ flex: 1, paddingVertical: 10, paddingHorizontal: 8, color: c.text, fontSize: 14 }}
                />
                <TouchableOpacity onPress={() => { setShowSearch(false); setSearchQuery(""); setSearchResults([]); }}>
                  <MaterialCommunityIcons name="close" size={18} color={c.textMuted} />
                </TouchableOpacity>
              </View>
              {searchResults.length > 0 && (
                <ScrollView style={{ maxHeight: 140, marginTop: 6 }} showsVerticalScrollIndicator={false}>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                    {searchResults.map((st) => {
                      const active = selectedSubtopic === st.slug;
                      return (
                        <TouchableOpacity
                          key={st.slug}
                          onPress={() => { setSelectedSubtopic(active ? null : st.slug); createSubtopicIfMissing(topicSlug, st.displayName, true).then(() => refreshFocusAreas()); setShowSearch(false); setSearchQuery(""); setSearchResults([]); }}
                          style={{ borderRadius: 14, borderWidth: 1.5, borderColor: active ? c.accent : c.border, paddingVertical: 6, paddingHorizontal: 12, backgroundColor: active ? c.accentBg : cardBg }}
                        >
                          <Text style={{ color: active ? c.accent : c.text, fontWeight: "600", fontSize: 12 }}>{st.displayName}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </ScrollView>
              )}
            </View>
          )}

        <ScrollView showsVerticalScrollIndicator={false} nestedScrollEnabled keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}>

          {/* Topic & Filter Area */}
          <View style={{ borderRadius: 18, backgroundColor: cardBg, borderWidth: 1, borderColor: c.border, padding: 12, marginBottom: 12 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {TOPICS.map((t) => {
                  const active = visualTopic === t.id;
                  return (
                    <TouchableOpacity key={t.id} onPress={() => { setPillTopic(t.id); setCustomTopic(""); }}>
                      <LinearGradient
                        colors={active ? [t.iconColor, t.iconColor + "cc"] : ["transparent", "transparent"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={{ borderRadius: 14, paddingVertical: 9, paddingHorizontal: 13, flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: active ? "transparent" : c.border }}
                      >
                        <MaterialCommunityIcons name={t.icon} size={16} color={active ? "#fff" : t.iconColor} />
                        <Text style={{ color: active ? "#fff" : c.text, fontWeight: "700", fontSize: 12, marginLeft: 7 }}>{t.name}</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <View style={{ flexDirection: "row", gap: 5 }}>
              {(["all", "beginner", "intermediate", "advanced", "core"] as const).map((level) => (
                <TouchableOpacity
                  key={level}
                  onPress={() => setAiFilter(level)}
                  style={{ flex: 1, borderRadius: 8, paddingVertical: 6, alignItems: "center", backgroundColor: aiFilter === level ? c.accent : "transparent", borderWidth: 1, borderColor: aiFilter === level ? c.accent : c.border }}
                >
                  <Text style={{ color: aiFilter === level ? "#fff" : c.textSub, fontWeight: "700", fontSize: 9.5, textTransform: "capitalize" }}>{level}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Focus Area Content Card */}
          <View style={{ borderRadius: 18, backgroundColor: cardBg, borderWidth: 1, borderColor: c.border, padding: 16, marginBottom: 14 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <MaterialCommunityIcons name="layers-outline" size={16} color={c.textSub} />
                <Text style={{ color: c.textSub, fontSize: 13, fontWeight: "700", letterSpacing: 0.5 }}>SUBPTOPICS</Text>
              </View>
              <TouchableOpacity onPress={() => refreshFocusAreas(true)} style={{ padding: 4 }}>
                <MaterialCommunityIcons name="refresh" size={16} color={c.textSub} />
              </TouchableOpacity>
            </View>

            {focusAreasLoading && (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 16, justifyContent: "center" }}>
                <ActivityIndicator size="small" color={c.accent} />
                <Text style={{ color: c.textMuted, fontSize: 13 }}>Loading focus areas...</Text>
              </View>
            )}

            {/* Recent & Popular */}
            {focusAreaSections.filter((s) => s.heading !== "Suggested").map((section) => {
              const icon = section.heading === "Recent" ? "history" : "fire";
              return (
                <View key={section.heading} style={{ marginBottom: 16 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                      <MaterialCommunityIcons name={icon} size={14} color={c.textSub} />
                      <Text style={{ color: c.textSub, fontSize: 12, fontWeight: "700", letterSpacing: 0.3 }}>{section.heading}</Text>
                    </View>
                    {section.heading === "Recent" && (
                      <TouchableOpacity onPress={() => { deleteSubtopicsByTopic(topicSlug, section.subtopics.map(s => s.slug)).then(() => refreshFocusAreas()); }} style={{ paddingHorizontal: 8, paddingVertical: 2 }}>
                        <Text style={{ color: c.textSub, fontSize: 11, fontWeight: "600" }}>Clear</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                    {section.subtopics.map((st) => {
                      const active = selectedSubtopic === st.slug;
                      return (
                        <TouchableOpacity
                          key={st.slug}
                          onPress={() => { setSelectedSubtopic(active ? null : st.slug); createSubtopicIfMissing(topicSlug, st.displayName, true).then(() => refreshFocusAreas()); }}
                          style={{ borderRadius: 14, borderWidth: 1.5, borderColor: active ? c.accent : c.border, paddingVertical: 8, paddingHorizontal: 14, backgroundColor: active ? c.accentBg : cardBg }}
                        >
                          <Text style={{ color: active ? c.accent : c.text, fontWeight: "600", fontSize: 13 }}>{st.displayName}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              );
            })}

            {/* Core subtopics */}
            {(aiFilter === "core" || aiFilter === "all") && coreSubtopics.length > 0 && (
              <>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 8 }}>
                  <MaterialCommunityIcons name="bookmark-outline" size={13} color={c.textSub} />
                  <Text style={{ color: c.textSub, fontSize: 12, fontWeight: "700", letterSpacing: 0.3 }}>CORE TOPICS</Text>
                </View>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
                  {coreSubtopics.map((st) => {
                    const active = selectedSubtopic === st.slug;
                    return (
                      <TouchableOpacity
                        key={st.slug}
                        onPress={() => { setSelectedSubtopic(active ? null : st.slug); createSubtopicIfMissing(topicSlug, st.displayName, true).then(() => refreshFocusAreas()); }}
                        style={{ borderRadius: 14, borderWidth: 1.5, borderColor: active ? c.accent : c.border, paddingVertical: 6, paddingHorizontal: 12, backgroundColor: active ? c.accentBg : cardBg }}
                      >
                        <Text style={{ color: active ? c.accent : c.text, fontWeight: "600", fontSize: 12 }}>{st.displayName}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            )}

            {/* AI Suggested subtopics */}
            {aiFilter !== "core" && (() => {
              const suggested = focusAreaSections.find((s) => s.heading === "Suggested");
              const items = suggested?.subtopics || [];
              const filtered = aiFilter === "all" ? items : items.filter((st) => st.difficulty === aiFilter);
              if (filtered.length === 0 && items.length === 0 && focusAreaSections.every((s) => s.heading !== "Suggested")) {
                return null;
              }
              if (filtered.length === 0) {
                return <Text style={{ color: c.textMuted, fontSize: 12, fontStyle: "italic", marginBottom: 14, textAlign: "center" }}>None for this level</Text>;
              }
              return (
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
                  {filtered.map((st) => {
                    const active = selectedSubtopic === st.slug;
                    const gradColors: readonly [string, string] = st.difficulty === "beginner" ? ["#059669", "#10b981"] : st.difficulty === "intermediate" ? ["#ca8a04", "#eab308"] : st.difficulty === "advanced" ? ["#dc2626", "#ef4444"] : [c.accent, c.accent];
                    return (
                      <TouchableOpacity
                        key={st.slug}
                        onPress={() => { setSelectedSubtopic(active ? null : st.slug); createSubtopicIfMissing(topicSlug, st.displayName, true).then(() => refreshFocusAreas()); }}
                      >
                        <LinearGradient
                          colors={gradColors}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={{ borderRadius: 14, paddingVertical: 8, paddingHorizontal: 14, borderWidth: active ? 2 : 0, borderColor: "#fff" }}
                        >
                          <Text style={{ color: "#fff", fontWeight: "700", fontSize: 13 }}>{st.displayName}</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              );
            })()}
          </View>

          <Text style={{ color: c.text, fontWeight: "700", marginTop: 14, marginBottom: 8, fontSize: 16 }}>Question Settings</Text>
        <View style={{ flexDirection: "row", gap: 10 }}>
          {/* Progress bar during generation */}
          {generating && (
            <View style={{ flex: 1, borderRadius: 14, borderWidth: 1, borderColor: c.border, backgroundColor: cardBg, padding: 14 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <ActivityIndicator size="small" color={c.accent} />
                <Text style={{ color: c.text, fontWeight: "700" }}>Generating questions...</Text>
              </View>
              <View style={{ height: 6, borderRadius: 999, backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)" }}>
                <View style={{ height: 6, borderRadius: 999, width: `${(progress / questionCount) * 100}%`, backgroundColor: c.accent }} />
              </View>
              <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 6 }}>{progress} / {questionCount} questions</Text>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={{ flexDirection: "row", gap: 10, paddingTop: 18, paddingBottom: 22 }}>
        <TouchableOpacity disabled={generating} onPress={handleGenerate} style={{ flex: 1 }}>
          <LinearGradient colors={["#2ea8ff", "#8b5cf6", "#ec4899"]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={{ borderRadius: 14, paddingVertical: 15, alignItems: "center", opacity: generating ? 0.6 : 1 }}>
            <Text style={{ color: "#fff", fontWeight: "800", fontSize: 19 }}>
              {generating ? "Generating..." : "Generate Quiz"}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setShowQ(true)} style={{ width: 70, borderRadius: 14, borderWidth: 1, borderColor: c.border, backgroundColor: cardBg, alignItems: "center", justifyContent: "center" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
            <Text style={{ color: c.text, fontSize: 20, fontWeight: "800" }}>{questionCount}</Text>
            <MaterialCommunityIcons name="chevron-down" size={16} color={c.textMuted} />
          </View>
        </TouchableOpacity>
      </View>
      </View>

      <PickerModal visible={showQ} title="Select Questions" options={QUESTION_OPTIONS} selected={questionCount} onSelect={setQuestionCount} onClose={() => setShowQ(false)} c={c} isDark={isDark} />
    </SafeAreaView>
  );
}
