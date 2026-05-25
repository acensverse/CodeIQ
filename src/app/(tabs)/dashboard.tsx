import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { useUser, useAuth } from '@clerk/clerk-expo';
import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { BlurView } from 'expo-blur';
import { getUserStats, UserStats } from '../../services/statsService';
import { useTheme } from '../../context/ThemeContext';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const { isDark, toggleTheme, c } = useTheme();
  const { user } = useUser();
  const { userId } = useAuth();
  const firstName = user?.firstName || 'Coder';

  const [stats, setStats] = useState<UserStats | null>(null);

  React.useEffect(() => {
    if (userId) {
      getUserStats(userId).then(setStats);
    }
  }, [userId]);

  const daysActive = stats?.daysActive || 0;
  const questionsSolved = stats?.totalSolved || 0;
  const isNewUser = questionsSolved === 0;
  const pythonSolved = stats?.topicProgress['Python'] || 0;
  const pythonPercent = Math.min(Math.round((pythonSolved / 10) * 100), 100);

  // Generate Activity Data
  const activityData = Array.from({ length: 35 }).map((_, i) => {
    if (!stats) return 'bg-white/5';
    const val = Object.values(stats.dailyActivity)[i % Object.keys(stats.dailyActivity).length] || 0;
    if (val > 5) return 'bg-blue-400';
    if (val > 2) return 'bg-blue-600';
    if (val > 0) return 'bg-blue-900 opacity-50';
    return 'bg-white/5';
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style={c.statusBar} />

      {/* Ambient Background Glows for Glassmorphism Effect */}
      <View className="absolute top-[10%] left-[-20%] w-72 h-72 bg-blue-600/30 rounded-full blur-[100px]" />
      <View className="absolute bottom-[20%] right-[-10%] w-80 h-80 bg-purple-600/20 rounded-full blur-[100px]" />

      <ScrollView
        className="flex-1 pt-8"
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 130 }}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
        bounces={false}
      >

        {/* Header: Greeting & Icons */}
        <View className="flex-row justify-between items-start mb-5">
          <View>
            <Text style={{ color: c.text }} className="text-4xl font-extrabold mb-2 tracking-tight">
              Hello, {firstName}! 👋
            </Text>
            <Text style={{ color: c.textSub }} className="text-base">
              Focus today, master tomorrow.
            </Text>
          </View>
          <View className="flex-row items-center gap-3 mt-1">
            {/* Theme Toggle */}
            <TouchableOpacity
              onPress={toggleTheme}
              className="w-12 h-12 rounded-full items-center justify-center"
              style={{ backgroundColor: c.accentBg, borderWidth: 1, borderColor: c.accentBorder }}
            >
              <Text style={{ fontSize: 18 }}>{isDark ? '☀️' : '🌙'}</Text>
            </TouchableOpacity>
            {/* Notification Bell */}
            <TouchableOpacity
              className="w-12 h-12 rounded-full items-center justify-center"
              style={{ backgroundColor: c.card, borderWidth: 1, borderColor: c.border }}
            >
              <Feather name="bell" size={20} color={c.text} />
              <View className="absolute top-3 right-3 w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.accent, borderWidth: 1.5, borderColor: c.bg }} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Continue Learning / Start Learning Card */}
        <BlurView intensity={40} tint="dark" className="rounded-3xl p-5 mb-6 border border-white/10 overflow-hidden">
          <Text className="text-blue-300 text-xs font-bold uppercase mb-4 tracking-wider bg-blue-900/40 self-start px-3 py-1 rounded-full">
            {isNewUser ? "Start Learning" : "Continue Learning"}
          </Text>
          <View className="flex-row items-center mb-4">
            <View className="w-12 h-12 rounded-2xl bg-[#08102a] items-center justify-center mr-3">
              <Image source={{ uri: 'https://img.icons8.com/color/48/python--v1.png' }} style={{ width: 24, height: 24 }} />
            </View>
            <View className="flex-1">
              <Text className="text-white text-lg font-bold mb-0.5">Python Basics</Text>
              <Text className="text-blue-200 text-xs">{isNewUser ? "Beginner" : "Medium"} • 10 Qs</Text>
            </View>
            <TouchableOpacity onPress={() => router.push('/topic')} className="w-12 h-12 rounded-full bg-blue-500/20 items-center justify-center border border-blue-500/30">
              <Feather name={isNewUser ? "play" : "arrow-right"} size={20} color="#60a5fa" />
            </TouchableOpacity>
          </View>

          <View className="flex-row justify-between mb-2">
            <Text className="text-white text-sm"><Text className="text-blue-400 font-bold">{pythonSolved} / 10</Text> Completed</Text>
            <Text className="text-blue-400 font-bold text-sm">{pythonPercent}%</Text>
          </View>
          <View className="h-2 w-full bg-black/40 rounded-full overflow-hidden">
            <View className={`h-full bg-blue-500 rounded-full shadow-lg shadow-blue-500`} style={{ width: `${pythonPercent}%` }} />
          </View>
        </BlurView>

        {/* Learning Activity */}
        <View className="mb-6">
          <View className="flex-row justify-between items-center mb-4 px-1">
            <Text className="text-white font-bold text-base">Your Learning Activity</Text>
            {!isNewUser && (
              <View className="flex-row items-center">
                <Text className="text-slate-400 text-xs mr-1">This Month</Text>
                <Feather name="chevron-down" size={12} color="#94a3b8" />
              </View>
            )}
          </View>

          {isNewUser ? (
            <BlurView intensity={40} tint="dark" className="rounded-3xl p-5 border border-white/10 items-center justify-center py-8 overflow-hidden">
              <View className="w-16 h-16 rounded-full bg-white/5 items-center justify-center mb-3">
                <Feather name="bar-chart-2" size={28} color="#64748b" />
              </View>
              <Text className="text-white font-bold text-base mb-2">No activity yet</Text>
              <Text className="text-slate-400 text-xs text-center px-6 leading-relaxed">
                Complete your first quiz to start tracking your daily progress and streaks!
              </Text>
            </BlurView>
          ) : (
            <BlurView intensity={40} tint="dark" className="rounded-3xl p-5 border border-white/10 flex-row overflow-hidden">
              {/* Left Graph */}
              <View className="flex-1 mr-4">
                <View className="flex-row">
                  <View className="mr-2 justify-between py-1">
                    <Text className="text-slate-500 text-[10px]">Mon</Text>
                    <Text className="text-slate-500 text-[10px]">Wed</Text>
                    <Text className="text-slate-500 text-[10px]">Fri</Text>
                    <Text className="text-slate-500 text-[10px]">Sun</Text>
                  </View>
                  <View className="flex-1 flex-row flex-wrap gap-1">
                    {activityData.map((color, idx) => (
                      <View key={idx} className={"w-[12px] h-[12px] rounded-[3px] " + color} />
                    ))}
                  </View>
                </View>
                <View className="flex-row justify-around ml-6 mt-2">
                  <Text className="text-slate-500 text-[10px]">W1</Text>
                  <Text className="text-slate-500 text-[10px]">W2</Text>
                  <Text className="text-slate-500 text-[10px]">W3</Text>
                  <Text className="text-slate-500 text-[10px]">W4</Text>
                  <Text className="text-slate-500 text-[10px]">W5</Text>
                </View>
              </View>

              {/* Right Stats */}
              <View className="w-24 justify-between border-l border-white/5 pl-4">
                <View>
                  <View className="flex-row items-center mb-1">
                    <Feather name="calendar" size={12} color="#94a3b8" />
                    <Text className="text-white font-extrabold text-xl ml-2">{daysActive}</Text>
                  </View>
                  <Text className="text-slate-400 text-[10px]">Days Active</Text>
                </View>
                <View>
                  <View className="flex-row items-center mb-1">
                    <Feather name="target" size={12} color="#ef4444" />
                    <Text className="text-white font-extrabold text-xl ml-2">{questionsSolved}</Text>
                  </View>
                  <Text className="text-slate-400 text-[10px]">Questions Solved</Text>
                </View>
              </View>
            </BlurView>
          )}
        </View>

        {/* Recently Practiced / Recommended */}
        <View className="mb-6">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-white font-bold text-base">
              {isNewUser ? "Recommended for you" : "Recently Practiced"}
            </Text>
            <Text className="text-blue-400 text-sm font-bold">View all</Text>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <BlurView intensity={40} tint="dark" className="rounded-2xl p-5 mr-4 border border-white/10 flex-row items-center w-[220px] overflow-hidden">
              <View className="w-10 h-10 rounded-xl bg-emerald-500/10 items-center justify-center mr-3">
                <Feather name="code" size={16} color="#10b981" />
              </View>
              <View className="flex-1">
                <Text className="text-white font-bold text-sm mb-0.5">Data Structures</Text>
                <Text className="text-slate-400 text-[10px]">Medium • 15 Qs</Text>
              </View>
              <Feather name="arrow-right" size={14} color="#475569" />
            </BlurView>

            <BlurView intensity={40} tint="dark" className="rounded-2xl p-5 mr-4 border border-white/10 flex-row items-center w-[220px] overflow-hidden">
              <View className="w-10 h-10 rounded-xl bg-blue-500/10 items-center justify-center mr-3">
                <Feather name="database" size={16} color="#3b82f6" />
              </View>
              <View className="flex-1">
                <Text className="text-white font-bold text-sm mb-0.5">DBMS</Text>
                <Text className="text-slate-400 text-[10px]">Easy • 12 Qs</Text>
              </View>
              <Feather name="arrow-right" size={14} color="#475569" />
            </BlurView>

            <BlurView intensity={40} tint="dark" className="rounded-2xl p-5 mr-8 border border-white/10 flex-row items-center w-[220px] overflow-hidden">
              <View className="w-10 h-10 rounded-xl bg-orange-500/10 items-center justify-center mr-3">
                <Text className="text-orange-400 font-extrabold text-[10px]">OOP</Text>
              </View>
              <View className="flex-1">
                <Text className="text-white font-bold text-sm mb-0.5">OOPS</Text>
                <Text className="text-slate-400 text-[10px]">Medium • 10 Qs</Text>
              </View>
              <Feather name="arrow-right" size={14} color="#475569" />
            </BlurView>
          </ScrollView>
        </View>

        {/* AI Insight Card */}
        <BlurView intensity={40} tint="dark" className="rounded-3xl p-5 mb-8 border border-white/10 overflow-hidden">
          <View className="flex-row items-center mb-4">
            <Feather name="zap" size={16} color="#60a5fa" />
            <Text className="text-white font-bold ml-2">AI Insight</Text>
          </View>

          {isNewUser ? (
            <View className="items-center justify-center py-2">
              <Text className="text-slate-300 text-sm text-center leading-relaxed">
                Take a few quizzes so our AI can analyze your coding patterns and suggest a personalized learning path!
              </Text>
            </View>
          ) : (
            <View className="flex-row">
              <View className="flex-1 pr-4">
                <Text className="text-white text-lg font-bold mb-3 leading-snug">
                  You are dominating in{'\n'}
                  <Text className="text-blue-400">{stats && Object.keys(stats.topicProgress).length > 0 ? Object.keys(stats.topicProgress).reduce((a, b) => stats.topicProgress[a] > stats.topicProgress[b] ? a : b) : 'Fundamentals'}</Text>.
                </Text>
                <Text className="text-slate-400 text-sm leading-relaxed">
                  However, algorithms like loops are slowing you down. Let's patch those weak spots!
                </Text>
              </View>

              {/* Visual Brain & Tags Area */}
              <View className="w-32 items-center justify-center relative">
                <View className="absolute w-24 h-24 rounded-full border border-blue-500/20 items-center justify-center">
                  <View className="w-16 h-16 rounded-full border border-blue-500/40 items-center justify-center bg-blue-900/20">
                    <MaterialCommunityIcons name="brain" size={24} color="#60a5fa" />
                  </View>
                </View>

                <View className="absolute -right-4 top-2 bg-emerald-950/60 border border-emerald-900/50 rounded-full px-3 py-1 flex-row items-center">
                  <Feather name="chevrons-up" size={12} color="#34d399" />
                  <Text className="text-emerald-400 text-xs font-bold ml-1">Basics</Text>
                </View>
                <View className="absolute -right-4 bottom-2 bg-rose-950/60 border border-rose-900/50 rounded-full px-3 py-1 flex-row items-center">
                  <Feather name="chevrons-down" size={12} color="#fb7185" />
                  <Text className="text-rose-400 text-xs font-bold ml-1">Loops</Text>
                </View>
              </View>
            </View>
          )}
        </BlurView>

      </ScrollView>
    </SafeAreaView>
  );
}
