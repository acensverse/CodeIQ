import { useAuth, useUser } from "@clerk/clerk-expo";
import Feather from "@expo/vector-icons/Feather";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { BlurView } from "expo-blur";
import { router, useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useMemo, useState, useCallback, useRef, useEffect } from "react";
import {
  Dimensions,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "../../context/ThemeContext";
import { getUserStats, getTopicTarget, UserStats } from "../../services/statsService";

const { width } = Dimensions.get("window");

const TOPIC_META: Record<string, { icon: string; iconColor: string; iconBg: string }> = {
  python:         { icon: 'language-python', iconColor: '#eab308', iconBg: 'rgba(234,179,8,0.18)' },
  javascript:     { icon: 'language-javascript', iconColor: '#f59e0b', iconBg: 'rgba(245,158,11,0.18)' },
  java:           { icon: 'language-java',    iconColor: '#ef4444', iconBg: 'rgba(239,68,68,0.18)' },
  datastructures: { icon: 'xml',             iconColor: '#10b981', iconBg: 'rgba(16,185,129,0.18)' },
  oops:           { icon: 'cube-outline',    iconColor: '#a855f7', iconBg: 'rgba(168,85,247,0.18)' },
  dbms:           { icon: 'database-outline',iconColor: '#3b82f6', iconBg: 'rgba(59,130,246,0.18)' },
  complexity:     { icon: 'chart-bell-curve', iconColor: '#06b6d4', iconBg: 'rgba(6,182,212,0.18)' },
  algorithms:     { icon: 'graph-outline',   iconColor: '#ef4444', iconBg: 'rgba(239,68,68,0.18)' },
  os:             { icon: 'monitor',         iconColor: '#06b6d4', iconBg: 'rgba(6,182,212,0.18)' },
  cn:             { icon: 'lan',             iconColor: '#f97316', iconBg: 'rgba(249,115,22,0.18)' },
};

const TOPIC_LABELS: Record<string, string> = {
  python: 'Python',
  javascript: 'JavaScript',
  java: 'Java',
  datastructures: 'Data Structures',
  oops: 'OOPS',
  dbms: 'DBMS',
  complexity: 'Space & Time',
  algorithms: 'Algorithms',
  os: 'Operating System',
  cn: 'Computer Networks',
};

export default function DashboardScreen() {
  const { isDark, toggleTheme, c } = useTheme();
  const { user } = useUser();
  const { userId } = useAuth();

  const firstName = user?.firstName || "Coder";

  const [stats, setStats] = useState<UserStats | null>(null);
  const now = new Date();
  const [heatmapYear, setHeatmapYear] = useState(now.getFullYear());

  const loadStats = useCallback(async () => {
    if (!userId) return;
    const s = await getUserStats(userId);
    setStats(s);
  }, [userId]);

  useFocusEffect(useCallback(() => { loadStats(); }, [loadStats]));

  const daysActive = stats?.daysActive || 0;
  const questionsSolved = stats?.totalSolved || 0;
  const isNewUser = questionsSolved === 0;

  const topicKeys = Object.keys(stats?.topicProgress || {}).filter(k => TOPIC_LABELS[k]);
  const topicOrder = stats?.topicOrder?.filter(k => TOPIC_LABELS[k]) || [];

  const strongestTopic = topicKeys.length > 0
    ? topicKeys.reduce((a, b) => (stats!.topicProgress[a] > stats!.topicProgress[b] ? a : b))
    : null;

  const weakestTopic = topicKeys.length > 0
    ? topicKeys.reduce((a, b) => (stats!.topicProgress[a] < stats!.topicProgress[b] ? a : b))
    : null;

  const mostRecentTopic = topicOrder.length > 0 ? topicOrder[topicOrder.length - 1] : null;
  const mostRecentTarget = mostRecentTopic && stats ? getTopicTarget(stats, mostRecentTopic) : 50;

  const heatmapData = useMemo(() => {
    if (!stats) return { rows: [] as ({ date: Date | null; count: number }[][]), monthPositions: [] as { col: number; label: string }[] };
    const year = heatmapYear;
    const yearStart = new Date(year, 0, 1);
    const firstSun = new Date(yearStart);
    firstSun.setDate(firstSun.getDate() - firstSun.getDay());
    const yearEnd = new Date(year, 11, 31);
    const lastSat = new Date(yearEnd);
    lastSat.setDate(lastSat.getDate() + (6 - lastSat.getDay()));

    const allDays: { date: Date | null; count: number }[] = [];
    for (let d = new Date(firstSun); d <= lastSat; d.setDate(d.getDate() + 1)) {
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      const key = `${d.getFullYear()}-${mm}-${dd}`;
      allDays.push({ date: new Date(d), count: stats.dailyActivity[key] || 0 });
    }

    const weeks: { date: Date | null; count: number }[][] = [];
    for (let i = 0; i < allDays.length; i += 7) weeks.push(allDays.slice(i, i + 7));

    const sunFirstRows: { date: Date | null; count: number }[][] = [[], [], [], [], [], [], []];
    for (const week of weeks) {
      for (let di = 0; di < 7; di++) sunFirstRows[di].push(week[di] || { date: null, count: 0 });
    }
    const rows = [sunFirstRows[1], sunFirstRows[2], sunFirstRows[3], sunFirstRows[4], sunFirstRows[5], sunFirstRows[6], sunFirstRows[0]];

    const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthPositions: { col: number; label: string }[] = [];
    for (let m = 0; m < 12; m++) {
      const monthStart = new Date(year, m, 1);
      const daysDiff = Math.floor((monthStart.getTime() - firstSun.getTime()) / 86400000);
      const weekCol = Math.floor(daysDiff / 7);
      monthPositions.push({ col: weekCol, label: MONTH_SHORT[m] });
    }

    return { rows, monthPositions };
  }, [stats, heatmapYear]);

  const heatmapRows = heatmapData.rows;
  const monthPositions = heatmapData.monthPositions;

  const heatmapMax = Math.max(1, ...heatmapRows.flat().map((c) => c.count));

  const getHeatColor = (count: number) => {
    if (count === 0) return isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
    const intensity = Math.min(1, count / heatmapMax);
    if (intensity < 0.25) return isDark ? "rgba(59,130,246,0.25)" : "rgba(59,130,246,0.2)";
    if (intensity < 0.5) return isDark ? "rgba(59,130,246,0.5)" : "rgba(59,130,246,0.4)";
    if (intensity < 0.75) return isDark ? "rgba(59,130,246,0.75)" : "rgba(59,130,246,0.65)";
    return c.accent;
  };

  const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const CELL_SIZE = 13;
  const CELL_GAP = 3;
  const CELL_STEP = CELL_SIZE + CELL_GAP;
  const gridScrollRef = useRef<ScrollView>(null);
  const currentMonthIndex = now.getMonth();
  const isCurrentYear = heatmapYear === now.getFullYear();

  useEffect(() => {
    if (isCurrentYear && monthPositions[currentMonthIndex]) {
      const offset = monthPositions[currentMonthIndex].col * CELL_STEP;
      setTimeout(() => gridScrollRef.current?.scrollTo({ x: Math.max(0, offset - 40), animated: false }), 100);
    }
  }, [heatmapYear, monthPositions, isCurrentYear]);

  const glassStyle = {
    borderColor: c.border,
    backgroundColor: isDark
      ? "rgba(255,255,255,0.06)"
      : "rgba(255,255,255,0.72)",
  };

  const secondaryGlassStyle = {
    borderColor: c.border,
    backgroundColor: isDark
      ? "rgba(255,255,255,0.04)"
      : "rgba(255,255,255,0.65)",
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style={c.statusBar} />

      {/* ── Ambient Glow ── */}
      <View className="absolute top-[10%] left-[-20%] w-72 h-72 bg-blue-600/30 rounded-full blur-[100px]" />
      <View className="absolute bottom-[20%] right-[-10%] w-80 h-80 bg-purple-600/20 rounded-full blur-[100px]" />

      <ScrollView
        className="flex-1 pt-5"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: 130,
        }}
        showsVerticalScrollIndicator={false}
        bounces={false}
        scrollEnabled={false}
      >
        {/* Header */}
        <View className="flex-row justify-between items-start mb-5">
          <View className="flex-1 pr-3">
            <Text
              style={{ color: c.text }}
              className="text-[30px] font-extrabold mb-2 tracking-tight"
            >
              Hello, {firstName}! 👋
            </Text>

            <Text style={{ color: c.textSub }} className="text-base">
              Focus today, master tomorrow.
            </Text>
          </View>

          <View className="flex-row items-center gap-3 mt-1">
            <TouchableOpacity
              onPress={toggleTheme}
              className="w-12 h-12 rounded-full items-center justify-center"
              style={{
                backgroundColor: c.accentBg,
                borderWidth: 1,
                borderColor: c.accentBorder,
              }}
            >
              <Text style={{ fontSize: 18 }}>
                {isDark ? "☀️" : "🌙"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="w-12 h-12 rounded-full items-center justify-center"
              style={{
                backgroundColor: c.card,
                borderWidth: 1,
                borderColor: c.border,
              }}
            >
              <Feather name="bell" size={20} color={c.text} />
              <View
                className="absolute top-3 right-3 w-2.5 h-2.5 rounded-full"
                style={{
                  backgroundColor: c.accent,
                  borderWidth: 1.5,
                  borderColor: c.bg,
                }}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Continue Learning */}
        <BlurView
          intensity={40}
          tint={isDark ? "dark" : "light"}
          className="rounded-3xl p-5 mb-6 border overflow-hidden"
          style={glassStyle}
        >
          <Text
            style={{ color: c.accent }}
            className="text-xs font-bold uppercase mb-4 tracking-wider self-start px-3 py-1 rounded-full"
          >
            {isNewUser ? "Start Learning" : "Continue Learning"}
          </Text>

          <View className="flex-row items-center mb-4">
            <View
              className="w-12 h-12 rounded-2xl items-center justify-center mr-3"
              style={{
                backgroundColor: mostRecentTopic
                  ? TOPIC_META[mostRecentTopic]?.iconBg || c.card
                  : c.card,
              }}
            >
              {mostRecentTopic ? (
                <MaterialCommunityIcons
                  name={(TOPIC_META[mostRecentTopic]?.icon || "book-outline") as any}
                  size={24}
                  color={TOPIC_META[mostRecentTopic]?.iconColor || c.accent}
                />
              ) : (
                <Image
                  source={{
                    uri: "https://img.icons8.com/color/48/python--v1.png",
                  }}
                  style={{ width: 24, height: 24 }}
                />
              )}
            </View>

            <View className="flex-1">
              <Text
                style={{ color: c.text }}
                className="text-lg font-bold mb-0.5"
              >
                {mostRecentTopic ? TOPIC_LABELS[mostRecentTopic] : "Python Basics"}
              </Text>

              <Text
                style={{ color: c.textSub }}
                className="text-xs"
              >
                {mostRecentTopic
                  ? `${stats?.topicProgress[mostRecentTopic] || 0} questions solved`
                  : isNewUser ? "Beginner" : "Medium"}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => router.push("/topic")}
              className="w-12 h-12 rounded-full items-center justify-center"
              style={{
                backgroundColor: c.accentBg,
                borderWidth: 1,
                borderColor: c.accentBorder,
              }}
            >
              <Feather
                name={isNewUser ? "play" : "arrow-right"}
                size={20}
                color={c.accent}
              />
            </TouchableOpacity>
          </View>

          {mostRecentTopic && (
            <>
              <View className="flex-row justify-between mb-2">
                <Text style={{ color: c.text, fontSize: 14 }}>
                  <Text style={{ color: c.accent, fontWeight: "700" }}>
                    {stats?.topicProgress[mostRecentTopic] || 0}
                  </Text>{" "}
                  / {mostRecentTarget} Completed
                </Text>

                <Text
                  style={{ color: c.accent, fontWeight: "700", fontSize: 14 }}
                >
                  {Math.min(100, Math.round(((stats?.topicProgress[mostRecentTopic] || 0) / mostRecentTarget) * 100))}%
                </Text>
              </View>

              <View
                className="h-2 w-full rounded-full overflow-hidden"
                style={{
                  backgroundColor: isDark ? "rgba(255,255,255,0.15)" : c.border,
                }}
              >
                <View
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(100, Math.round(((stats?.topicProgress[mostRecentTopic] || 0) / mostRecentTarget) * 100))}%`,
                    backgroundColor: c.accent,
                    shadowColor: c.accent,
                    shadowOpacity: 0.45,
                    shadowRadius: 6,
                    elevation: 4,
                  }}
                />
              </View>
            </>
          )}
        </BlurView>

        {/* Learning Activity */}
        <View className="mb-6">
          <View className="flex-row justify-between items-center mb-4 px-1">
            <Text style={{ color: c.text, fontWeight: "700", fontSize: 16 }}>
              Your Learning Activity
            </Text>

            {!isNewUser && (
              <View className="flex-row items-center gap-1">
                <TouchableOpacity
                  onPress={() => { if (heatmapYear > 2024) setHeatmapYear((y: number) => y - 1); }}
                  style={{ opacity: heatmapYear > 2024 ? 1 : 0.3 }}
                  className="w-7 h-7 rounded-full items-center justify-center"
                >
                  <Feather name="chevron-left" size={16} color={c.text} />
                </TouchableOpacity>
                <Text style={{ color: c.textSub, fontSize: 13, fontWeight: "600", minWidth: 50, textAlign: "center" }}>
                  {heatmapYear}
                </Text>
                <TouchableOpacity
                  onPress={() => { if (heatmapYear < now.getFullYear()) setHeatmapYear((y: number) => y + 1); }}
                  style={{ opacity: heatmapYear < now.getFullYear() ? 1 : 0.3 }}
                  className="w-7 h-7 rounded-full items-center justify-center"
                >
                  <Feather name="chevron-right" size={16} color={c.text} />
                </TouchableOpacity>
              </View>
            )}
          </View>

          {isNewUser ? (
            <BlurView
              intensity={35}
              tint={isDark ? "dark" : "light"}
              className="rounded-3xl p-5 border items-center justify-center py-8 overflow-hidden"
              style={secondaryGlassStyle}
            >
              <View className="w-16 h-16 rounded-full items-center justify-center mb-3" style={{ backgroundColor: c.card }}>
                <Feather name="bar-chart-2" size={28} color={isDark ? "#64748b" : c.accent} />
              </View>
              <Text style={{ color: c.text, fontWeight: "700", fontSize: 16, marginBottom: 8 }}>
                No activity yet
              </Text>
              <Text style={{ color: c.textSub, fontSize: 12, textAlign: "center", paddingHorizontal: 24, lineHeight: 18 }}>
                Complete your first quiz to start tracking your daily progress and streaks!
              </Text>
            </BlurView>
          ) : (
            <BlurView
              intensity={35}
              tint={isDark ? "dark" : "light"}
              className="rounded-3xl p-5 border overflow-hidden"
              style={secondaryGlassStyle}
            >
              <View className="flex-row">
                {/* Day labels */}
                <View style={{ width: 30, paddingTop: 16 }}>
                  {DAY_LABELS.map((label, di) => (
                    <Text key={`day-${di}`} style={{ color: c.textSub, fontSize: 9, height: CELL_SIZE, lineHeight: CELL_SIZE, marginBottom: CELL_GAP, textAlign: "right", paddingRight: 6 }}>
                      {label}
                    </Text>
                  ))}
                </View>

                {/* Scrollable grid */}
                <View className="flex-1">
                  <ScrollView ref={gridScrollRef} horizontal showsHorizontalScrollIndicator={false}>
                    <View>
                      {/* Month labels row */}
                      <View style={{ height: 16, position: "relative", marginBottom: 4 }}>
                        {monthPositions.map((mp, mi) => {
                          const isCurrent = isCurrentYear && mi === currentMonthIndex;
                          return (
                            <Text key={`ml-${mi}`} style={{ color: isCurrent ? c.accent : c.textSub, fontSize: 9, fontWeight: isCurrent ? "700" : "400", position: "absolute", left: mp.col * CELL_STEP }}>
                              {mp.label}
                            </Text>
                          );
                        })}
                      </View>

                      {/* Grid rows (Mon, Tue, Wed, Thu, Fri, Sat, Sun) */}
                      {heatmapRows.map((row, ri) => (
                        <View key={`row-${ri}`} style={{ flexDirection: "row", gap: CELL_GAP, marginBottom: CELL_GAP }}>
                          {row.map((cell, ci) => (
                            <View
                              key={`${ri}-${ci}`}
                              style={{
                                width: CELL_SIZE,
                                height: CELL_SIZE,
                                borderRadius: 3,
                                backgroundColor: cell.date ? getHeatColor(cell.count) : "transparent",
                              }}
                            />
                          ))}
                        </View>
                      ))}
                    </View>
                  </ScrollView>

                  {/* Legend */}
                  <View className="flex-row items-center justify-end mt-3 gap-1.5">
                    <Text style={{ color: c.textSub, fontSize: 9 }}>Less</Text>
                    {[0, 0.2, 0.4, 0.65, 1].map((level) => (
                      <View key={level} style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: level === 0 ? (isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)") : level < 0.5 ? (isDark ? "rgba(59,130,246,0.25)" : "rgba(59,130,246,0.2)") : level < 0.75 ? (isDark ? "rgba(59,130,246,0.5)" : "rgba(59,130,246,0.4)") : level < 1 ? (isDark ? "rgba(59,130,246,0.75)" : "rgba(59,130,246,0.65)") : c.accent }} />
                    ))}
                    <Text style={{ color: c.textSub, fontSize: 9 }}>More</Text>
                  </View>
                </View>
              </View>
            </BlurView>
          )}
        </View>

        {/* AI Insight */}
        <BlurView
          intensity={40}
          tint={isDark ? "dark" : "light"}
          className="rounded-3xl p-5 mb-8 border overflow-hidden"
          style={glassStyle}
        >
          <View className="flex-row items-center mb-4">
            <Feather name="zap" size={16} color={c.accent} />
            <Text style={{ color: c.text, fontWeight: "700", marginLeft: 8 }}>
              AI Insight
            </Text>
          </View>

          {isNewUser ? (
            <View className="items-center justify-center py-2">
              <Text style={{ color: c.textSub, fontSize: 14, textAlign: "center", lineHeight: 20 }}>
                Take a few quizzes so our AI can analyze your coding patterns and suggest a personalized learning path!
              </Text>
            </View>
          ) : (
            <View className="flex-row">
              <View className="flex-1 pr-4">
                <Text style={{ color: c.text, fontSize: 18, fontWeight: "700", marginBottom: 5, lineHeight: 22 }}>
                  You are dominating in{"\n"}
                  <Text style={{ color: c.accent }}>
                    {strongestTopic ? TOPIC_LABELS[strongestTopic] : "Fundamentals"}
                  </Text>
                  .
                </Text>

                <Text style={{ color: c.textSub, fontSize: 14, lineHeight: 20 }}>
                  {weakestTopic && strongestTopic !== weakestTopic
                    ? `${TOPIC_LABELS[weakestTopic]} needs more practice. Keep going!`
                    : "Keep practicing to build your skills!"}
                </Text>
              </View>

              <View className="w-32 items-center justify-center relative">
                <View className="absolute w-24 h-24 rounded-full items-center justify-center"
                  style={{ borderWidth: 1, borderColor: "rgba(59,130,246,0.20)" }}>
                  <View className="w-16 h-16 rounded-full items-center justify-center"
                    style={{ borderWidth: 1, borderColor: "rgba(96,165,250,0.35)", backgroundColor: "rgba(30,64,175,0.18)" }}>
                    <MaterialCommunityIcons name="brain" size={24} color="#60a5fa" />
                  </View>
                </View>

                {strongestTopic && (
                  <View className="absolute -right-4 top-2 rounded-full px-3 py-1 flex-row items-center"
                    style={{ backgroundColor: "rgba(6,78,59,0.55)", borderWidth: 1, borderColor: "rgba(16,185,129,0.25)" }}>
                    <Feather name="chevrons-up" size={12} color="#34d399" />
                    <Text style={{ color: "#34d399", fontSize: 11, fontWeight: "700", marginLeft: 4 }}>
                      {TOPIC_LABELS[strongestTopic]}
                    </Text>
                  </View>
                )}

                {weakestTopic && strongestTopic !== weakestTopic && (
                  <View className="absolute -right-4 bottom-2 rounded-full px-3 py-1 flex-row items-center"
                    style={{ backgroundColor: "rgba(76,5,25,0.55)", borderWidth: 1, borderColor: "rgba(244,63,94,0.25)" }}>
                    <Feather name="chevrons-down" size={12} color="#fb7185" />
                    <Text style={{ color: "#fb7185", fontSize: 11, fontWeight: "700", marginLeft: 4 }}>
                      {TOPIC_LABELS[weakestTopic]}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          )}
        </BlurView>
      </ScrollView>
    </SafeAreaView>
  );
}
