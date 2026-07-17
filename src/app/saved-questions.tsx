import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useAuth } from "@clerk/clerk-expo";
import { Stack, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { QuizQuestion } from "../constants/mockQuizData";
import { useTheme } from "../context/ThemeContext";
import { getSavedQuestions, unsaveQuestion } from "../services/savedQuestionsService";
import { topicSlugToDisplayName } from "../services/topicsService";

export default function SavedQuestionsScreen() {
  const { c, isDark } = useTheme();
  const { userId } = useAuth();
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<QuizQuestion | null>(null);

  const loadSaved = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const qs = await getSavedQuestions(userId);
    setQuestions(qs);
    setLoading(false);
  }, [userId]);

  useEffect(() => { loadSaved(); }, [loadSaved]);

  const handleUnsave = async (q: QuizQuestion) => {
    if (!userId) return;
    const key = (q as any)?.__savedKey ?? q.id;
    await unsaveQuestion(userId, key);
    setQuestions((prev) => prev.filter((x) => ((x as any)?.__savedKey ?? x.id) !== key));
    if (((selected as any)?.__savedKey ?? selected?.id) === key) setSelected(null);
  };

  if (selected) {
    const q = selected;
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style={c.statusBar} />
        <View style={{ paddingHorizontal: 16, paddingTop: 12, flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}>
            <TouchableOpacity onPress={() => setSelected(null)} style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: c.bg, justifyContent: "center", alignItems: "center", borderWidth: 1, borderColor: c.border }}>
              <MaterialCommunityIcons name="chevron-left" size={22} color={c.text} />
            </TouchableOpacity>
            <Text style={{ color: c.text, fontSize: 16, fontWeight: "800", marginLeft: 10, flex: 1 }}>Question</Text>
            <TouchableOpacity onPress={() => handleUnsave(q)} style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: c.bg, justifyContent: "center", alignItems: "center", borderWidth: 1, borderColor: c.border }}>
              <MaterialCommunityIcons name="bookmark-off-outline" size={18} color={c.textSub} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {q.codeSnippet && (
              <View style={{ backgroundColor: isDark ? "#1e293b" : "#f1f5f9", borderRadius: 14, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: isDark ? "rgba(99,102,241,0.3)" : "rgba(148,163,184,0.4)" }}>
                <Text style={{ color: isDark ? "#e2e8f0" : "#334155", fontFamily: "monospace", fontSize: 13, lineHeight: 20 }}>{q.codeSnippet}</Text>
              </View>
            )}

            <Text style={{ color: c.text, fontSize: 18, fontWeight: "800", marginBottom: 16 }}>{q.title}</Text>

            <View style={{ gap: 10 }}>
              {q.options.map((opt) => (
                <View key={opt.id} style={{ padding: 16, borderRadius: 12, borderWidth: 1.5, borderColor: opt.isCorrect ? "#10b981" : c.border, backgroundColor: opt.isCorrect ? (isDark ? "rgba(16,185,129,0.12)" : "rgba(16,185,129,0.06)") : c.card }}>
                  <Text style={{ color: opt.isCorrect ? "#10b981" : c.text, fontWeight: opt.isCorrect ? "700" : "400", fontSize: 14 }}>{opt.text}</Text>
                </View>
              ))}
            </View>

            {q.analysis && (
              <View style={{ marginTop: 20, gap: 8 }}>
                <View style={{ padding: 14, borderRadius: 12, backgroundColor: isDark ? "rgba(16,185,129,0.10)" : "#f0fdf4", borderWidth: 1, borderColor: "rgba(16,185,129,0.2)" }}>
                  <Text style={{ color: "#10b981", fontSize: 12, fontWeight: "800", marginBottom: 4 }}>CORRECT ANSWER</Text>
                  <Text style={{ color: c.text, fontSize: 13 }}>{q.analysis.correctAnswer}</Text>
                </View>
                <View style={{ padding: 14, borderRadius: 12, backgroundColor: isDark ? "rgba(99,102,241,0.10)" : "#eef2ff", borderWidth: 1, borderColor: "rgba(99,102,241,0.2)" }}>
                  <Text style={{ color: c.accent, fontSize: 12, fontWeight: "800", marginBottom: 4 }}>KEY TRICK</Text>
                  <Text style={{ color: c.text, fontSize: 13 }}>{q.analysis.keyTrick}</Text>
                </View>
                <View style={{ padding: 14, borderRadius: 12, backgroundColor: isDark ? "rgba(255,255,255,0.04)" : "#f8fafc", borderWidth: 1, borderColor: c.border }}>
                  <Text style={{ color: c.textSub, fontSize: 12, fontWeight: "800", marginBottom: 4 }}>EXPLANATION</Text>
                  <Text style={{ color: c.text, fontSize: 13 }}>{q.analysis.explanation}</Text>
                </View>
                <View style={{ padding: 14, borderRadius: 12, backgroundColor: isDark ? "rgba(251,191,36,0.08)" : "#fffbeb", borderWidth: 1, borderColor: "rgba(251,191,36,0.2)" }}>
                  <Text style={{ color: "#f59e0b", fontSize: 12, fontWeight: "800", marginBottom: 4 }}>TRICK TO REMEMBER</Text>
                  <Text style={{ color: c.text, fontSize: 13 }}>{q.analysis.trickToRemember}</Text>
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style={c.statusBar} />

      <View style={{ paddingHorizontal: 16, paddingTop: 12, flex: 1 }}>
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}>
          <TouchableOpacity onPress={() => router.back()} style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: c.bg, justifyContent: "center", alignItems: "center", borderWidth: 1, borderColor: c.border }}>
            <MaterialCommunityIcons name="chevron-left" size={22} color={c.text} />
          </TouchableOpacity>
          <Text style={{ color: c.text, fontSize: 20, fontWeight: "900", marginLeft: 10 }}>Saved Questions</Text>
        </View>

        {loading ? (
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <ActivityIndicator size="large" color={c.accent} />
          </View>
        ) : questions.length === 0 ? (
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <MaterialCommunityIcons name="bookmark-outline" size={48} color={c.textSub} />
            <Text style={{ color: c.textSub, fontSize: 15, marginTop: 12, textAlign: "center" }}>No saved questions yet</Text>
          </View>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={{ gap: 10 }}>
              {questions.map((q) => (
                <TouchableOpacity
                  key={(q as any).__savedKey ?? q.id}
                  activeOpacity={0.7}
                  onPress={() => setSelected(q)}
                  style={{ padding: 14, borderRadius: 14, backgroundColor: c.card, borderWidth: 1, borderColor: c.border }}
                >
                  <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
                    <View style={{ flex: 1 }}>
                      <Text numberOfLines={2} style={{ color: c.text, fontSize: 14, fontWeight: "700" }}>{q.title}</Text>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 }}>
                        <Text style={{ color: c.accent, fontSize: 11, fontWeight: "600", backgroundColor: isDark ? "rgba(99,102,241,0.15)" : "rgba(99,102,241,0.08)", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 }}>{topicSlugToDisplayName(q.language)}</Text>
                        <Text style={{ color: c.textSub, fontSize: 11 }}>{q.options.length} options</Text>
                      </View>
                    </View>
                    <MaterialCommunityIcons name="chevron-right" size={20} color={c.textSub} />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
}
