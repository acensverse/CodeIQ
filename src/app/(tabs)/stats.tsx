import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  ActivityIndicator, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stack, useFocusEffect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { BlurView } from 'expo-blur';
import Animated, { FadeInDown, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import Feather from '@expo/vector-icons/Feather';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useAuth } from '@clerk/clerk-expo';
import { useTheme } from '../../context/ThemeContext';
import { getUserStats, getTopicTarget, UserStats } from '../../services/statsService';

const { width } = Dimensions.get('window');

// XP per question solved, levels every 200 XP
const XP_PER_QUESTION = 20;
const XP_PER_LEVEL = 200;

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

// Last 7 days activity
const getLast7Days = (dailyActivity: Record<string, number>) => {
  const days = [];
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0=Sun, 6=Sat
  const sunday = new Date(today);
  sunday.setDate(today.getDate() - dayOfWeek);
  for (let i = 0; i < 7; i++) {
    const d = new Date(sunday);
    d.setDate(sunday.getDate() + i);
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    const label = d.toLocaleDateString('en', { weekday: 'short' }).slice(0, 1);
    days.push({ key, label, count: dailyActivity[key] || 0 });
  }
  return days;
};

export default function StatsScreen() {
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
    const s = await getUserStats(userId);
    setStats(s);
    setLoading(false);
  }, [userId]);

  // Reload stats every time this tab is focused
  useFocusEffect(useCallback(() => { loadStats(); }, [loadStats]));

  const totalXP = stats ? stats.totalSolved * XP_PER_QUESTION : 0;
  const level = stats ? Math.floor(totalXP / XP_PER_LEVEL) + 1 : 1;
  const xpInLevel = stats ? totalXP % XP_PER_LEVEL : 0;
  const xpPct = stats ? xpInLevel / XP_PER_LEVEL : 0;

  const animatedBarStyle = useAnimatedStyle(() => ({
    width: withTiming(`${Math.max(xpPct * 100, 2)}%`, { duration: 800 }),
  }));

  if (loading || !stats) {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg, justifyContent: 'center', alignItems: 'center' }}>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style={c.statusBar} />
        <ActivityIndicator size="large" color={accent} />
        <Text style={{ color: c.textMuted, marginTop: 12, fontSize: 14 }}>Loading your progress…</Text>
      </View>
    );
  }

  const topicsCount = Object.keys(stats.topicProgress).length;
  const bestStreak = stats.daysActive;

  const allTopicKeys = Object.keys(stats.topicProgress).filter(k => TOPIC_LABELS[k]);
  const orderedKeys = stats.topicOrder?.length
    ? [...stats.topicOrder.filter(k => allTopicKeys.includes(k)), ...allTopicKeys.filter(k => !stats.topicOrder?.includes(k))]
    : allTopicKeys;
  const topicEntries = orderedKeys.map(k => [k, stats.topicProgress[k]] as [string, number]);
  const last7 = getLast7Days(stats.dailyActivity);
  const maxDay = Math.max(...last7.map(d => d.count), 1);

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style={c.statusBar} />

      {/* Ambient glow */}
      <View className="absolute top-[10%] left-[-20%] w-72 h-72 bg-blue-600/30 rounded-full blur-[100px]" />
      <View className="absolute bottom-[20%] right-[-10%] w-80 h-80 bg-purple-600/20 rounded-full blur-[100px]" />


      <ScrollView scrollEnabled={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: Math.max(insets.top + 16, 24), paddingBottom: insets.bottom + 120 }}
      >
        {/* ── Header ── */}
        <Animated.View entering={FadeInDown.duration(500).springify()} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <View>
            <Text style={{ color: c.text, fontSize: 28, fontWeight: '900', letterSpacing: -0.5 }}>Your Progress</Text>
            <Text style={{ color: c.textMuted, fontSize: 13, marginTop: 2 }}>Track your learning journey</Text>
          </View>
          <TouchableOpacity onPress={loadStats}
            style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: c.card, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}>
            <Feather name="refresh-cw" size={17} color={accentSoft} />
          </TouchableOpacity>
        </Animated.View>

        {/* ── Overall Progress Card ── */}
        <Animated.View entering={FadeInDown.duration(500).delay(80).springify()} style={{ marginBottom: 16 }}>
          <BlurView intensity={isDark ? 25 : 40} tint={isDark ? 'dark' : 'light'}
            style={{ borderRadius: 24, borderWidth: 1, borderColor: c.border, overflow: 'hidden',
              backgroundColor: isDark ? 'rgba(15,12,30,0.6)' : 'rgba(255,255,255,0.5)', padding: 20 }}>

            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 18 }}>
              {/* Level ring */}
              <View style={{ width: 70, height: 70, borderRadius: 35, borderWidth: 3, borderColor: '#f59e0b',
                backgroundColor: 'rgba(245,158,11,0.15)',
                alignItems: 'center', justifyContent: 'center', marginRight: 16 }}>
                <MaterialCommunityIcons name="trophy" size={30} color="#f59e0b" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: c.textMuted, fontSize: 12, fontWeight: '600', letterSpacing: 0.5, marginBottom: 2 }}>Overall Progress</Text>
                <Text style={{ color: c.text, fontSize: 26, fontWeight: '900', letterSpacing: -0.5 }}>Level {level}</Text>
                <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 2 }}>
                  {xpInLevel} / {XP_PER_LEVEL} XP to Level {level + 1}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ color: accentSoft, fontSize: 13, fontWeight: '700' }}>{totalXP} XP</Text>
                <Text style={{ color: c.textMuted, fontSize: 10, marginTop: 2 }}>Total</Text>
              </View>
            </View>

            {/* XP Progress Bar */}
            <View style={{ height: 8, borderRadius: 4, backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)' }}>
              <Animated.View style={[{ height: 8, borderRadius: 4,
                backgroundColor: '#f59e0b',
                shadowColor: '#f59e0b', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 8 }, animatedBarStyle]} />
            </View>
          </BlurView>
        </Animated.View>

        {/* ── 3 Stat Pills ── */}
        <Animated.View entering={FadeInDown.duration(500).delay(160).springify()}
          style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}>
          {[
            { label: 'Questions', value: String(stats.totalSolved), icon: 'check-circle' as const, color: '#10b981' },
            { label: 'Topics',    value: String(topicsCount),        icon: 'book-open' as const,    color: '#3b82f6' },
            { label: 'Days Active', value: String(bestStreak),        icon: 'zap' as const,          color: '#eab308' },
          ].map((s) => (
            <BlurView key={s.label} intensity={isDark ? 25 : 40} tint={isDark ? 'dark' : 'light'}
              style={{ flex: 1, borderRadius: 18, borderWidth: 1, borderColor: c.border, overflow: 'hidden',
                backgroundColor: isDark ? 'rgba(15,12,30,0.6)' : 'rgba(255,255,255,0.5)', padding: 14, alignItems: 'center' }}>
              <View style={{ width: 30, height: 25, borderRadius: 17, backgroundColor: `${s.color}20`,
                alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                <Feather name={s.icon} size={16} color={s.color} />
              </View>
              <Text style={{ color: c.text, fontSize: 20, fontWeight: '900' }}>{s.value}</Text>
              <Text style={{ color: c.textMuted, fontSize: 10, fontWeight: '600', marginTop: 3, textAlign: 'center' }}>{s.label}</Text>
            </BlurView>
          ))}
        </Animated.View>

        {/* ── Topic Mastery ── */}
        <Animated.View entering={FadeInDown.duration(500).delay(240).springify()} style={{ marginBottom: 24 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <Text style={{ color: c.text, fontSize: 20, fontWeight: '800', letterSpacing: -0.3 }}>Topic Mastery</Text>
            {topicEntries.length > 0 && (
              <TouchableOpacity onPress={() => router.push('/topic-mastery')}
                style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ color: accentSoft, fontSize: 13, fontWeight: '700', marginRight: 4 }}>View all</Text>
                <MaterialCommunityIcons name="chevron-right" size={16} color={accentSoft} />
              </TouchableOpacity>
            )}
          </View>

          <BlurView intensity={isDark ? 25 : 40} tint={isDark ? 'dark' : 'light'}
            style={{ borderRadius: 24, borderWidth: 1, borderColor: c.border, overflow: 'hidden',
              backgroundColor: isDark ? 'rgba(15,12,30,0.6)' : 'rgba(255,255,255,0.5)', padding: 16 }}>

            {topicEntries.length === 0 ? (
              <View style={{ alignItems: 'center', paddingVertical: 24 }}>
                <MaterialCommunityIcons name="book-open-outline" size={36} color={c.textMuted} />
                <Text style={{ color: c.textMuted, marginTop: 10, fontSize: 14 }}>No topics attempted yet.</Text>
                <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 4 }}>Start a quiz to see progress here!</Text>
              </View>
            ) : (
              [...topicEntries].reverse().slice(0, 2)
                .map(([key, solved], idx) => {
                  const meta = TOPIC_META[key] ?? { icon: 'book-outline', iconColor: '#94a3b8', iconBg: 'rgba(148,163,184,0.15)', barColor: '#3b82f6' };
                  const target = getTopicTarget(stats, key);
                  const pct = topicPct(solved, target);
                  return (
                    <View key={key} style={{ marginBottom: idx < 1 ? 18 : 0 }}>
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

        {/* ── Last 7 Days Activity ── */}
        <Animated.View entering={FadeInDown.duration(500).delay(320).springify()} style={{ marginBottom: 8 }}>
          <Text style={{ color: c.text, fontSize: 20, fontWeight: '800', marginBottom: 14, letterSpacing: -0.3 }}>Daily Activity</Text>

          <BlurView intensity={isDark ? 25 : 40} tint={isDark ? 'dark' : 'light'}
            style={{ borderRadius: 24, borderWidth: 1, borderColor: c.border, overflow: 'hidden',
              backgroundColor: isDark ? 'rgba(15,12,30,0.6)' : 'rgba(255,255,255,0.5)', padding: 20 }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 80 }}>
              {last7.map((day) => {
                const barH = day.count > 0 ? Math.max((day.count / maxDay) * 64, 10) : 4;
                const isToday = day.key === (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; })();
                return (
                  <View key={day.key} style={{ alignItems: 'center', flex: 1 }}>
                    <View style={{ width: 10, height: barH, borderRadius: 5,
                      backgroundColor: day.count > 0 ? (isToday ? accent : accentSoft) : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'),
                      shadowColor: day.count > 0 ? accent : 'transparent',
                      shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.7, shadowRadius: 6,
                    }} />
                    <Text style={{ color: isToday ? accentSoft : c.textMuted, fontSize: 10, fontWeight: isToday ? '700' : '500', marginTop: 6 }}>
                      {day.label}
                    </Text>
                  </View>
                );
              })}
            </View>
          </BlurView>
        </Animated.View>
      </ScrollView>
    </View>
  );
}
