import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stack, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { BlurView } from 'expo-blur';
import Animated, { FadeInDown } from 'react-native-reanimated';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useAuth } from '@clerk/clerk-expo';
import { useTheme } from '../context/ThemeContext';
import { getUserStats, getTopicTarget, UserStats } from '../services/statsService';

// ── Topic Metadata ──
const TOPIC_META: Record<string, { icon: string; iconColor: string; iconBg: string; barColor: string }> = {
  python:         { icon: 'language-python', iconColor: '#eab308', iconBg: 'rgba(234,179,8,0.18)',   barColor: '#10b981' },
  javascript:     { icon: 'language-javascript', iconColor: '#f59e0b', iconBg: 'rgba(245,158,11,0.18)',  barColor: '#eab308' },
  java:           { icon: 'language-java',    iconColor: '#ef4444', iconBg: 'rgba(239,68,68,0.18)',   barColor: '#f97316' },
  datastructures: { icon: 'xml',             iconColor: '#10b981', iconBg: 'rgba(16,185,129,0.18)',  barColor: '#eab308' },
  oops:           { icon: 'cube-outline',    iconColor: '#a855f7', iconBg: 'rgba(168,85,247,0.18)',  barColor: '#10b981' },
  dbms:           { icon: 'database-outline',iconColor: '#3b82f6', iconBg: 'rgba(59,130,246,0.18)',  barColor: '#ef4444' },
  complexity:     { icon: 'chart-bell-curve', iconColor: '#06b6d4', iconBg: 'rgba(6,182,212,0.18)',  barColor: '#06b6d4' },
  algorithms:     { icon: 'graph-outline',   iconColor: '#ef4444', iconBg: 'rgba(239,68,68,0.18)',   barColor: '#a855f7' },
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
};

const topicPct = (solved: number, target: number) => Math.min(100, Math.round((solved / target) * 100));

export default function TopicMasteryScreen() {
  const { c, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { userId } = useAuth();

  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);

  const accent = isDark ? '#5f48f4' : c.accent;
  const accentSoft = isDark ? '#818cf8' : c.accentSoft;

  const loadStats = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setStats(await getUserStats(userId));
    setLoading(false);
  }, [userId]);

  useFocusEffect(useCallback(() => { loadStats(); }, [loadStats]));

  if (loading || !stats) {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg, justifyContent: 'center', alignItems: 'center' }}>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style={c.statusBar} />
        <ActivityIndicator size="large" color={accent} />
      </View>
    );
  }

  const allTopicKeys = Object.keys(stats.topicProgress).filter(k => TOPIC_LABELS[k]);
  const orderedKeys = stats.topicOrder?.length
    ? [...stats.topicOrder.filter(k => allTopicKeys.includes(k)), ...allTopicKeys.filter(k => !stats.topicOrder?.includes(k))]
    : allTopicKeys;
  const topicEntries = orderedKeys.map(k => [k, stats.topicProgress[k]] as [string, number]).reverse();

  // ── Render ──
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style={c.statusBar} />

      {/* ── Ambient Glow ── */}
      <View className="absolute top-[10%] left-[-20%] w-72 h-72 bg-blue-600/30 rounded-full blur-[100px]" />
      <View className="absolute bottom-[20%] right-[-10%] w-80 h-80 bg-purple-600/20 rounded-full blur-[100px]" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: Math.max(insets.top + 16, 24), paddingBottom: insets.bottom + 120 }}
      >
        {/* ── Header ── */}
        <Animated.View entering={FadeInDown.duration(500).springify()} style={{ marginBottom: 24 }}>
          <Text style={{ color: c.text, fontSize: 28, fontWeight: '900', letterSpacing: -0.5 }}>Topic Mastery</Text>
          <Text style={{ color: c.textMuted, fontSize: 13, marginTop: 2 }}>All topics at a glance</Text>
        </Animated.View>

        {/* ── Topic List Card ── */}
        <Animated.View entering={FadeInDown.duration(500).delay(80).springify()} style={{ marginBottom: 24 }}>
          <BlurView intensity={isDark ? 25 : 40} tint={isDark ? 'dark' : 'light'}
            style={{ borderRadius: 24, borderWidth: 1, borderColor: c.border, overflow: 'hidden',
              backgroundColor: isDark ? 'rgba(15,12,30,0.6)' : 'rgba(255,255,255,0.5)', padding: 16 }}>

            {topicEntries.length === 0 ? (
              /* ── Empty State ── */
              <View style={{ alignItems: 'center', paddingVertical: 24 }}>
                <MaterialCommunityIcons name="book-open-outline" size={36} color={c.textMuted} />
                <Text style={{ color: c.textMuted, marginTop: 10, fontSize: 14 }}>No topics attempted yet.</Text>
                <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 4 }}>Start a quiz to see progress here!</Text>
              </View>
            ) : (
              /* ── Topic Rows ── */
              topicEntries.map(([key, solved], idx) => {
                const meta = TOPIC_META[key] ?? { icon: 'book-outline', iconColor: '#94a3b8', iconBg: 'rgba(148,163,184,0.15)', barColor: '#3b82f6' };
                const target = getTopicTarget(stats, key);
                const pct = topicPct(solved, target);
                return (
                    <View key={key} style={{ marginBottom: idx < topicEntries.length - 1 ? 18 : 0 }}>
                      {/* Topic Row: Icon + Label + Percentage */}
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                        <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: meta.iconBg,
                          alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                          <MaterialCommunityIcons name={meta.icon as any} size={20} color={meta.iconColor} />
                        </View>
                        <Text style={{ flex: 1, color: c.text, fontSize: 15, fontWeight: '700' }}>
                          {TOPIC_LABELS[key] ?? key}
                        </Text>
                        <Text style={{ color: meta.barColor, fontSize: 14, fontWeight: '800' }}>{pct}%</Text>
                      </View>
                      <Text style={{ color: c.textMuted, fontSize: 10, marginBottom: 8, marginLeft: 50 }}>
                        {solved} / {target} solved
                      </Text>
                      {/* Progress Bar */}
                      <View style={{ height: 6, borderRadius: 3, backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)', marginLeft: 50 }}>
                      <View style={{ height: 6, borderRadius: 3, width: `${pct}%`, backgroundColor: meta.barColor,
                        shadowColor: meta.barColor, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.7, shadowRadius: 6 }} />
                    </View>
                  </View>
                );
              })
            )}
          </BlurView>
        </Animated.View>
      </ScrollView>
    </View>
  );
}
