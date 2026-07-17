import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useAuth } from "@clerk/clerk-expo";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import InteractiveResultBox from "../components/InteractiveResultBox";
import QuizQuestionComponent from "../components/QuizQuestion";

import { QuizOption, QuizQuestion } from "../constants/mockQuizData";
import { useTheme } from "../context/ThemeContext";
import {
  fetchGlobalPrebuiltQuestion,
  fetchWeakPointAnalysis,
  generateBatchQuestions,
} from "../services/aiService";
import { buildSavedQuestionKey, isQuestionSaved, saveQuestion, unsaveQuestion } from "../services/savedQuestionsService";
import { topicSlugToDisplayName } from "../services/topicsService";
import { clearQuizCheckpoint, loadQuizCheckpoint, matchesCurrentParams, saveQuizCheckpoint, QuizCheckpoint } from "../services/quizRecovery";
import { getCachedQuestions } from "../services/questionCache";
import { incrementSubtopicUsage } from "../services/subtopicsService";

export default function QuizScreen() {
  const { isDark, c } = useTheme();
  const { topic, difficulty, mode, goal, aiSession, subtopic } = useLocalSearchParams<{
    topic: string;
    difficulty: string;
    mode?: string;
    goal?: string;
    aiSession?: string;
    subtopic?: string;
  }>();
  const quizMode = mode || "practice";
  const isTimed = quizMode === "timed";
  const isMock = quizMode === "mock";
  const isPractice = quizMode === "practice";
  const goalTarget = Math.max(1, Number(goal) || 50);

  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [questionNumber, setQuestionNumber] = useState(1);
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [skippedCount, setSkippedCount] = useState(0);

  const { userId } = useAuth();

  const [selectedOption, setSelectedOption] = useState<QuizOption | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [weakPoint, setWeakPoint] = useState<string | undefined>();
  const [analyzing, setAnalyzing] = useState(false);
  const [showInsights, setShowInsights] = useState(false);
  const [skipsRemaining, setSkipsRemaining] = useState(3);
  const [timer, setTimer] = useState(30);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const savedIdsRef = useRef<Set<string>>(new Set());
  const scope = { topic, difficulty, subtopic };
  const currentSavedKey = question ? buildSavedQuestionKey(question.id, scope) : null;
  const isCurrentSaved = currentSavedKey ? savedIds.has(currentSavedKey) : false;
  const [preloadedQuestions, setPreloadedQuestions] = useState<QuizQuestion[] | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const preloadedRef = useRef<QuizQuestion[] | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const [showRecoveryPrompt, setShowRecoveryPrompt] = useState(false);
  const [pendingCheckpoint, setPendingCheckpoint] = useState<QuizCheckpoint | null>(null);

  const resetQuizState = useCallback(() => {
    setQuestion(null);
    setLoading(true);
    setError(null);
    setQuestionNumber(1);
    setSeenIds([]);
    setCorrectCount(0);
    setIncorrectCount(0);
    setSkippedCount(0);
    setSelectedOption(null);
    setIsSubmitted(false);
    setWeakPoint(undefined);
    setAnalyzing(false);
    setShowInsights(false);
    setSkipsRemaining(3);
    setTimer(30);
    setSavedIds(new Set());
    savedIdsRef.current = new Set();
    setPreloadedQuestions(null);
    preloadedRef.current = null;
    setQuestionIndex(0);
  }, []);

  const handleResume = async () => {
    const cp = pendingCheckpoint;
    if (!cp) return;
    setLoading(true);
    setShowRecoveryPrompt(false);
    setPendingCheckpoint(null);
    setError(null);
    setQuestionNumber(cp.questionNumber);
    setQuestionIndex(cp.questionIndex);
    setSeenIds(cp.seenIds);
    setCorrectCount(cp.correctCount);
    setIncorrectCount(cp.incorrectCount);
    setSkippedCount(cp.skippedCount);
    setSkipsRemaining(cp.skipsRemaining);
    setTimer(cp.timer);
    if (cp.currentQuestion) {
      const q = { ...cp.currentQuestion };
      q.options = [...q.options].sort(() => Math.random() - 0.5);
      setQuestion(q);
      if (cp.selectedOptionId) {
        const matched = q.options.find((o) => o.id === cp.selectedOptionId);
        if (matched) setSelectedOption(matched);
      }
    }
    if (cp.preloadedQuestions && cp.preloadedQuestions.length > 0) {
      preloadedRef.current = cp.preloadedQuestions;
      setPreloadedQuestions(cp.preloadedQuestions);
    }
    setIsSubmitted(cp.isSubmitted ?? false);
    setShowInsights(cp.showInsights ?? false);
    setWeakPoint(cp.weakPoint);
    setLoading(false);
  };

  const handleStartFresh = async () => {
    await clearQuizCheckpoint();
    resetQuizState();
    setShowRecoveryPrompt(false);
    setPendingCheckpoint(null);
    loadQuestion(0);
  };

  const finishQuiz = useCallback(() => {
    clearQuizCheckpoint();
    const computedSkipped = Math.max(0, goalTarget - correctCount - incorrectCount);
    router.replace({
      pathname: "/quiz-results",
      params: {
        mode: quizMode,
        total: String(goalTarget),
        correct: String(correctCount),
        incorrect: String(incorrectCount),
        skipped: String(computedSkipped),
      },
    });
  }, [correctCount, incorrectCount, goalTarget, quizMode]);

  const isLastQuestion = preloadedRef.current
    ? questionIndex >= preloadedRef.current.length - 1
    : questionNumber >= goalTarget;

  const loadQuestion = useCallback(async (overrideIndex?: number) => {
    setError(null);
    setSelectedOption(null);
    setIsSubmitted(false);
    setWeakPoint(undefined);
    setShowInsights(false);
    if (isTimed) setTimer(30);

    const preloaded = preloadedRef.current;
    if (preloaded) {
      const idx = overrideIndex ?? questionIndex;
      if (idx >= preloaded.length) {
        finishQuiz();
        return;
      }
      const q = { ...preloaded[idx] };
      q.options = [...q.options].sort(() => Math.random() - 0.5);
      setQuestion(q);
      setQuestionNumber(idx + 1);
      setSeenIds((prev) => [...prev, q.id]);
      setLoading(false);
      return;
    }

    try {
      const q = await fetchGlobalPrebuiltQuestion(
        topic || "Python", difficulty || "Medium", seenIds, subtopic,
      );
      q.options = [...q.options].sort(() => Math.random() - 0.5);
      setQuestion(q);
      setSeenIds((prev) => [...prev, q.id]);
    } catch {
      try {
        const generated = await generateBatchQuestions(
          topic || "python", difficulty || "Medium", goalTarget,
          userId || undefined, undefined, subtopic,
        );
        if (generated.length > 0) {
          preloadedRef.current = generated;
          setPreloadedQuestions(generated);
          const q = { ...generated[0] };
          q.options = [...q.options].sort(() => Math.random() - 0.5);
          setQuestion(q);
          setQuestionNumber(1);
          setSeenIds([q.id]);
          setLoading(false);
          return;
        }
      } catch {}
      setError("No questions yet. Generate a quiz first.");
    }
    setLoading(false);
  }, [topic, difficulty, seenIds, subtopic, isTimed, questionIndex, questionNumber, goalTarget, userId, finishQuiz]);

  useEffect(() => {
    loadQuizCheckpoint().then((cp) => {
      if (cp && matchesCurrentParams(cp, { topic, difficulty, mode, goal, aiSession })) {
        setPendingCheckpoint(cp);
        setShowRecoveryPrompt(true);
        setLoading(false);
        return;
      }
      clearQuizCheckpoint().then(() => {
        if (aiSession === "true") {
          const cached = getCachedQuestions();
          if (cached && cached.length > 0) {
            preloadedRef.current = cached;
            setPreloadedQuestions(cached);
          }
        }
        loadQuestion(0);
      });
    });
  }, []);

  useEffect(() => {
    if (!userId || !question) return;
    const key = buildSavedQuestionKey(question.id, scope);
    isQuestionSaved(userId, key).then((saved) => {
      if (saved) {
        setSavedIds((prev) => new Set(prev).add(key));
      }
    });
  }, [userId, question?.id, topic, difficulty]);

  useEffect(() => {
    if (!question || loading || showRecoveryPrompt || error) return;
    const t = setTimeout(() => {
      saveQuizCheckpoint({
        version: 1,
        timestamp: Date.now(),
        topic: topic ?? "",
        difficulty: difficulty ?? "",
        mode: quizMode,
        goal: goalTarget,
        aiSession,
        questionNumber,
        questionIndex,
        seenIds,
        correctCount,
        incorrectCount,
        skippedCount,
        skipsRemaining,
        timer,
        currentQuestion: question,
        selectedOptionId: selectedOption?.id ?? null,
        isSubmitted,
        showInsights,
        weakPoint,
        preloadedQuestions: preloadedRef.current,
      });
    }, 300);
    return () => clearTimeout(t);
  }, [
    question?.id, questionNumber, questionIndex, correctCount,
    incorrectCount, skippedCount, skipsRemaining, timer, isSubmitted,
    selectedOption?.id, loading, showRecoveryPrompt, error,
  ]);

  const toggleSave = useCallback(async () => {
    if (!userId || !question) return;
    const key = buildSavedQuestionKey(question.id, scope);
    const alreadySaved = savedIdsRef.current.has(key);

    const ok = alreadySaved
      ? await unsaveQuestion(userId, key)
      : await saveQuestion(userId, question, scope);
    if (!ok) return;

    setSavedIds((prev) => {
      const next = new Set(prev);
      if (alreadySaved) next.delete(key);
      else next.add(key);
      savedIdsRef.current = next;
      return next;
    });
  }, [userId, question?.id, topic, difficulty]);

  useEffect(() => {
    savedIdsRef.current = savedIds;
  }, [savedIds]);

  useEffect(() => {
    if (!isTimed || isSubmitted || loading) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    timerRef.current = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isTimed, isSubmitted, loading, questionNumber]);

  useEffect(() => {
    if (isTimed && timer <= 0 && !isSubmitted && !loading) {
      setSkippedCount((p) => p + 1);

      if (preloadedRef.current) {
        const nextIdx = questionIndex + 1;
        if (nextIdx >= preloadedRef.current.length) {
          finishQuiz();
          return;
        }
        setQuestionIndex(nextIdx);
        return loadQuestion(nextIdx);
      }

      const nextNumber = questionNumber + 1;
      if (nextNumber > goalTarget) {
        finishQuiz();
        return;
      }
      setTimer(30);
      setQuestionNumber(nextNumber);
      loadQuestion();
    }
  }, [timer, isTimed, isSubmitted, loading, questionNumber, goalTarget, finishQuiz, questionIndex]);

  const handleSubmit = async () => {
    if (!selectedOption || !question) return;

    setIsSubmitted(true);

    if (subtopic && topic) {
      incrementSubtopicUsage(topic, subtopic);
    }

    if (!selectedOption.isCorrect) {
      setIncorrectCount((p) => p + 1);
      setAnalyzing(true);
      setShowInsights(true);

      try {
        const res = await fetchWeakPointAnalysis(
          question,
          selectedOption.id,
        );
        setWeakPoint(res);
      } catch {
        setWeakPoint("AI analysis failed.");
      } finally {
        setAnalyzing(false);
      }
    } else {
      setCorrectCount((p) => p + 1);
      setShowInsights(true);
    }

    if (userId && !isPractice) {
      import("../services/statsService").then(
        ({ incrementQuestionsSolved }) => {
          incrementQuestionsSolved(userId, topic || "Python");
        },
      );
    }
  };

  const handleNext = () => {
    if (!isSubmitted) setSkippedCount((p) => p + 1);
    if (!isSubmitted && isMock) {
      setSkipsRemaining((p) => p - 1);
    }

    if (preloadedRef.current) {
      const nextIdx = questionIndex + 1;
      if (nextIdx >= preloadedRef.current.length) {
        finishQuiz();
        return;
      }
      setQuestionIndex(nextIdx);
      loadQuestion(nextIdx);
      return;
    }

    if (!isSubmitted && !isPractice) {
      setSeenIds((prev) => [...prev, question!.id]);
    }
    const nextNumber = questionNumber + 1;
    if (nextNumber > goalTarget) {
      finishQuiz();
      return;
    }
    setQuestionNumber(nextNumber);
    loadQuestion();
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style={c.statusBar} />

        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={c.accent} />
          <Text style={{ marginTop: 12, color: c.textSub }}>
            Loading question...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleRetryWithAI = () => {
    loadQuestion(0);
  };

  if (showRecoveryPrompt) {
    const cp = pendingCheckpoint;
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style={c.statusBar} />

        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 24 }}>
          <View style={{
            backgroundColor: c.card,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: c.border,
            padding: 24,
            width: "100%",
            alignItems: "center",
          }}>
            <View style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: c.accentBg, borderWidth: 1, borderColor: c.accentBorder, alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
              <MaterialCommunityIcons name="history" size={26} color={c.accent} />
            </View>

            <Text style={{ color: c.text, fontSize: 20, fontWeight: "800", textAlign: "center" }}>
              Resume Quiz ?
            </Text>

            <Text style={{ color: c.textSub, marginTop: 6, textAlign: "center", fontSize: 13, lineHeight: 20 }}>
              You have an unfinished {cp?.mode} quiz
            </Text>

            <View style={{ flexDirection: "row", gap: 8, marginTop: 10, flexWrap: "wrap", justifyContent: "center" }}>
              {cp ? (
                <View style={{ backgroundColor: c.accentBg, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 8 }}>
                  <Text style={{ color: c.accent, fontWeight: "700", fontSize: 13 }}>
                    {topicSlugToDisplayName(cp.topic)}
                  </Text>
                </View>
              ) : null}
              <View style={{ backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)", paddingHorizontal: 12, paddingVertical: 5, borderRadius: 8 }}>
                <Text style={{ color: c.textSub, fontWeight: "600", fontSize: 13 }}>
                  {cp?.difficulty}
                </Text>
              </View>
            </View>

            <View style={{ width: "100%", flexDirection: "row", justifyContent: "space-around", marginTop: 16, paddingVertical: 12, backgroundColor: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)", borderRadius: 14 }}>
              <View style={{ alignItems: "center" }}>
                <Text style={{ color: c.text, fontSize: 20, fontWeight: "900" }}>{cp?.questionNumber}</Text>
                <Text style={{ color: c.textSub, fontSize: 11, fontWeight: "600" }}>Question</Text>
              </View>
              <View style={{ width: 1, backgroundColor: c.border }} />
              <View style={{ alignItems: "center" }}>
                <Text style={{ color: c.text, fontSize: 20, fontWeight: "900" }}>{cp?.goal}</Text>
                <Text style={{ color: c.textSub, fontSize: 11, fontWeight: "600" }}>Total</Text>
              </View>
              <View style={{ width: 1, backgroundColor: c.border }} />
              <View style={{ alignItems: "center" }}>
                <Text style={{ color: "#10b981", fontSize: 20, fontWeight: "900" }}>{cp ? cp.correctCount : 0}</Text>
                <Text style={{ color: c.textSub, fontSize: 11, fontWeight: "600" }}>Correct</Text>
              </View>
            </View>

            <View style={{ flexDirection: "row", gap: 10, marginTop: 20, width: "100%" }}>
              <TouchableOpacity
                onPress={handleStartFresh}
                style={{
                  flex: 1,
                  padding: 15,
                  borderRadius: 14,
                  backgroundColor: c.card,
                  borderWidth: 1,
                  borderColor: c.border,
                }}
              >
                <Text style={{ color: c.text, fontWeight: "700", fontSize: 15, textAlign: "center" }}>
                  Start Fresh
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleResume}
                style={{
                  flex: 1,
                  padding: 15,
                  borderRadius: 14,
                  backgroundColor: c.accent,
                }}
              >
                <Text style={{ color: "#fff", fontWeight: "700", fontSize: 15, textAlign: "center" }}>
                  Resume
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !question) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style={c.statusBar} />

        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 24 }}>
          <View style={{
            backgroundColor: c.card,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: c.border,
            padding: 24,
            width: "100%",
            alignItems: "center",
          }}>
            <View style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: c.accentBg, borderWidth: 1, borderColor: c.accentBorder, alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
              <MaterialCommunityIcons name="lightning-bolt" size={26} color={c.accent} />
            </View>

            <Text style={{ color: c.text, fontSize: 20, fontWeight: "800", textAlign: "center" }}>
              No questions yet
            </Text>

            <Text style={{ color: c.textSub, marginTop: 6, textAlign: "center", fontSize: 13, lineHeight: 20 }}>
              {error === "No prebuilt questions found for this topic and difficulty. Try generating some first!"
                ? "No prebuilt questions for this topic. Auto-generation failed — check that EXPO_PUBLIC_GROQ_API_KEY is set in your .env."
                : error}
            </Text>

            <View style={{ flexDirection: "row", gap: 10, marginTop: 20, width: "100%" }}>
              <TouchableOpacity
                onPress={() => router.back()}
                style={{
                  flex: 1,
                  padding: 15,
                  borderRadius: 14,
                  backgroundColor: c.card,
                  borderWidth: 1,
                  borderColor: c.border,
                }}
              >
                <Text style={{ color: c.text, fontWeight: "700", fontSize: 15, textAlign: "center" }}>
                  Go Back
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleRetryWithAI}
                style={{
                  flex: 1,
                  padding: 15,
                  borderRadius: 14,
                  backgroundColor: c.accent,
                }}
              >
                <Text style={{ color: "#fff", fontWeight: "700", fontSize: 15, textAlign: "center" }}>
                  Generate Quiz
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const isCorrect = selectedOption?.isCorrect ?? false;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style={c.statusBar} />

      <ScrollView
        className="flex-1 px-5 py-6"
        contentContainerStyle={{ paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER BOX (SOLID FIXED) */}
        <View
          style={{
            backgroundColor: c.card,
            borderRadius: 14,
            padding: 14,
            borderWidth: 1,
            borderColor: c.border,
            marginBottom: 18,
          }}
        >
          <View className="flex-row justify-between items-start">
            <View className="flex-1">
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Text style={{ color: c.accent, fontSize: 12, fontWeight: "700" }}>
                  Question {questionNumber}{goalTarget > 0 ? `/${goalTarget}` : ""} • {topicSlugToDisplayName(question.language)}
                </Text>
                {isTimed && (
                  <View style={{ backgroundColor: timer <= 10 ? "rgba(239,68,68,0.15)" : "rgba(99,102,241,0.15)", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }}>
                    <Text style={{ color: timer <= 10 ? "#ef4444" : c.accent, fontSize: 14, fontWeight: "900" }}>
                      {timer}s
                    </Text>
                  </View>
                )}
              </View>

              <Text style={{ color: c.text, fontSize: 22, fontWeight: "800" }}>
                {question.title}
              </Text>
            </View>

            <View style={{ flexDirection: "row", gap: 6 }}>
              <TouchableOpacity
                onPress={toggleSave}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 10,
                  backgroundColor: isCurrentSaved ? c.accent : c.bg,
                  justifyContent: "center",
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: isCurrentSaved ? c.accent : c.border,
                }}
              >
                <MaterialCommunityIcons
                  name={isCurrentSaved ? "bookmark" : "bookmark-outline"}
                  size={20}
                  color={isCurrentSaved ? "#fff" : c.textSub}
                />
              </TouchableOpacity>

              <TouchableOpacity
                disabled={!isSubmitted}
                onPress={() => setShowInsights(!showInsights)}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 10,
                  backgroundColor: c.bg,
                  justifyContent: "center",
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: c.border,
                  opacity: isSubmitted ? 1 : 0.5,
                }}
              >
                <Text style={{ fontSize: 18 }}>💡</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* OPTIONS */}
        <QuizQuestionComponent
          question={question}
          selectedOptionId={selectedOption?.id ?? null}
          onSelectOption={setSelectedOption}
          isSubmitted={isSubmitted}
        />

        {/* AI INSIGHT */}
        {isSubmitted && (
          <View style={{ marginTop: 18 }}>
            
            {analyzing ? (
              <View className="items-center">
                <ActivityIndicator color={c.accent} />
                <Text style={{ marginTop: 10, color: c.text }}>
                  AI analyzing...
                </Text>
              </View>
            ) : (
              <InteractiveResultBox
                isCorrect={isCorrect}
                analysis={question.analysis}
                weakPointAnalysis={weakPoint}
                visible={showInsights}
              />
            )}
          </View>
        )}

        {/* BUTTONS */}
        <View style={{ flexDirection: "row", gap: 10, marginTop: 22 }}>
          {!isSubmitted ? (
            <>
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={!selectedOption}
                style={{
                  flex: 1,
                  padding: 16,
                  borderRadius: 14,
                  backgroundColor: selectedOption ? c.accent : c.card,
                  opacity: !selectedOption ? 0.8 : 1,
                }}
              >
                <Text style={{ textAlign: "center", color: "#fff", fontWeight: "700", fontSize: 16 }}>
                  Submit Answer
                </Text>
              </TouchableOpacity>
              {(!isMock || skipsRemaining > 0) && (
                <TouchableOpacity
                  onPress={handleNext}
                  style={{
                    padding: 16,
                    borderRadius: 14,
                    backgroundColor: c.card,
                    borderWidth: 1,
                    borderColor: c.border,
                  }}
                >
                  <Text style={{ color: c.text, fontWeight: "700", fontSize: 16 }}>
                    Skip{isMock ? ` (${skipsRemaining})` : ""}
                  </Text>
                </TouchableOpacity>
              )}
            </>
          ) : (
            <TouchableOpacity
              onPress={isLastQuestion ? finishQuiz : handleNext}
              style={{ flex: 1, padding: 16, borderRadius: 14, backgroundColor: c.accent }}
            >
              <Text style={{ textAlign: "center", color: "#fff", fontWeight: "700", fontSize: 16 }}>
                {isLastQuestion ? "Finish" : "Next Question"}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
