import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { useUser, useAuth } from '@clerk/clerk-expo';
import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { BlurView } from 'expo-blur';
import { getUserStats, UserStats } from '../../services/statsService';
import { useTheme } from '../../context/ThemeContext';

Dimensions.get('window');

export default function ProfileScreen() {
  const { c } = useTheme();
  const { user } = useUser();
  const { signOut } = useAuth();
  
  const [stats, setStats] = useState<UserStats | null>(null);

  React.useEffect(() => {
    if (user?.id) {
      getUserStats(user.id).then(setStats);
    }
  }, [user?.id]);

  const firstName = user?.firstName || 'CoderDev';
  const questionsSolved = stats?.totalSolved || 142;
  // Mock data for UI fidelity
  const accuracy = 78;
  const topicsLearned = 24;

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style={c.statusBar} />

      {/* Ambient Background Glow */}
      <View className="absolute top-[10%] right-[-20%] w-96 h-96 bg-blue-600/15 rounded-full blur-[120px]" />
      
      <ScrollView 
        className="flex-1 pt-10" 
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
        bounces={false}
      >
        


        {/* Avatar Section */}
        <View className="flex-row items-center mb-5 px-2">
          {/* Avatar Container with Glow */}
          <View className="relative mr-5">
            <View className="absolute -inset-2 bg-blue-500/20 rounded-full blur-md" />
            <View className="w-24 h-24 rounded-full border-2 border-blue-500 overflow-hidden items-center justify-center bg-[#12121a]">
              {user?.imageUrl ? (
                <Image source={{ uri: user.imageUrl }} style={{ width: '100%', height: '100%' }} />
              ) : (
                <Ionicons name="person" size={40} color="#60a5fa" />
              )}
            </View>
            <TouchableOpacity className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#12121a] border border-white/10 items-center justify-center shadow-lg">
              <Feather name="edit-2" size={12} color="white" />
            </TouchableOpacity>
          </View>

          <View className="flex-1">
            <View className="flex-row items-center mb-1">
              <Text style={{ color: c.text }} className="text-2xl font-extrabold mr-2">{firstName}</Text>
              <MaterialIcons name="verified" size={18} color={c.accent} />
            </View>
            <Text style={{ color: c.textSub }} className="text-sm mb-3">AI Learning Enthusiast</Text>
            <View style={{ backgroundColor: c.accentBg, borderColor: c.accentBorder, borderWidth: 1 }} className="px-3 py-1.5 rounded-full self-start flex-row items-center">
              <MaterialCommunityIcons name="star-circle" size={16} color={c.accentSoft} />
              <Text style={{ color: c.accentSoft }} className="text-xs font-bold ml-1.5">Level 12</Text>
            </View>
          </View>
        </View>

        {/* XP Progress Card */}
        <BlurView intensity={30} tint="dark" className="rounded-3xl p-4 mb-4 border border-white/10 flex-row overflow-hidden">
          <View className="w-12 h-12 rounded-2xl bg-blue-900/30 border border-blue-500/30 items-center justify-center mr-4">
            <MaterialCommunityIcons name="star-outline" size={24} color="#60a5fa" />
          </View>
          <View className="flex-1 justify-center">
            <View className="flex-row justify-between items-end mb-1">
              <Text style={{ color: c.text }} className="font-bold text-sm">XP Progress</Text>
              <Text style={{ color: c.textSub }} className="text-xs"><Text style={{ color: c.accentSoft }} className="font-bold">1200</Text> / 2000 XP</Text>
            </View>
            <View style={{ backgroundColor: c.progressBg, borderColor: c.border, borderWidth: 1 }} className="h-2.5 w-full rounded-full overflow-hidden mb-1.5">
              <View style={{ backgroundColor: c.accent }} className="h-full rounded-full" style={{ width: '60%', backgroundColor: c.accent }} />
            </View>
            <Text style={{ color: c.textMuted }} className="text-[10px]">800 XP to Level 13</Text>
          </View>
        </BlurView>

        {/* Stats Card */}
        <BlurView intensity={30} tint="dark" className="rounded-3xl py-4 px-2 mb-4 border border-white/10 flex-row overflow-hidden justify-around items-center">
          <View className="items-center flex-1">
            <View className="w-8 h-8 rounded-full bg-blue-900/30 items-center justify-center mb-2">
              <MaterialCommunityIcons name="file-document-outline" size={16} color="#60a5fa" />
            </View>
            <Text className="text-white text-xl font-bold mb-0.5">{questionsSolved}</Text>
            <Text className="text-slate-400 text-[10px] text-center">Questions{'\n'}Solved</Text>
          </View>
          
          <View className="h-12 w-[1px] bg-white/10" />
          
          <View className="items-center flex-1">
            <View className="w-8 h-8 rounded-full bg-emerald-900/30 items-center justify-center mb-2">
              <MaterialCommunityIcons name="target" size={16} color="#34d399" />
            </View>
            <Text className="text-white text-xl font-bold mb-0.5">{accuracy}%</Text>
            <Text className="text-slate-400 text-[10px] text-center">Accuracy</Text>
          </View>
          
          <View className="h-12 w-[1px] bg-white/10" />
          
          <View className="items-center flex-1">
            <View className="w-8 h-8 rounded-full bg-blue-900/30 items-center justify-center mb-2">
              <Feather name="book-open" size={16} color="#60a5fa" />
            </View>
            <Text className="text-white text-xl font-bold mb-0.5">{topicsLearned}</Text>
            <Text className="text-slate-400 text-[10px] text-center">Topics{'\n'}Learned</Text>
          </View>
        </BlurView>

        {/* Settings Menu */}
        <Text style={{ color: c.text }} className="text-base font-bold mb-3 px-2">Settings</Text>
        <BlurView intensity={30} tint={c.blurTint} style={{ borderColor: c.border, borderWidth: 1 }} className="rounded-3xl overflow-hidden mb-4">
          <TouchableOpacity style={{ borderBottomColor: c.border, borderBottomWidth: 1 }} className="flex-row items-center p-4">
            <View style={{ backgroundColor: c.accentBg }} className="w-8 h-8 rounded-full items-center justify-center mr-4">
              <Feather name="user" size={16} color={c.accentSoft} />
            </View>
            <Text style={{ color: c.text }} className="text-sm font-medium flex-1">Account</Text>
            <Feather name="chevron-right" size={16} color={c.textMuted} />
          </TouchableOpacity>
          
          <TouchableOpacity style={{ borderBottomColor: c.border, borderBottomWidth: 1 }} className="flex-row items-center p-6">
            <View style={{ backgroundColor: c.accentBg }} className="w-8 h-8 rounded-full items-center justify-center mr-4">
              <MaterialCommunityIcons name="crown-outline" size={18} color={c.accentSoft} />
            </View>
            <Text style={{ color: c.text }} className="text-sm font-medium flex-1">Subscription</Text>
            <Feather name="chevron-right" size={16} color={c.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity style={{ borderBottomColor: c.border, borderBottomWidth: 1 }} className="flex-row items-center p-6">
            <View style={{ backgroundColor: c.accentBg }} className="w-8 h-8 rounded-full items-center justify-center mr-4">
              <Feather name="bell" size={16} color={c.accentSoft} />
            </View>
            <Text style={{ color: c.text }} className="text-sm font-medium flex-1">Notifications</Text>
            <Feather name="chevron-right" size={16} color={c.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity style={{ borderBottomColor: c.border, borderBottomWidth: 1 }} className="flex-row items-center p-6">
            <View style={{ backgroundColor: c.accentBg }} className="w-8 h-8 rounded-full items-center justify-center mr-4">
              <Feather name="shield" size={16} color={c.accentSoft} />
            </View>
            <Text style={{ color: c.text }} className="text-sm font-medium flex-1">Privacy & Security</Text>
            <Feather name="chevron-right" size={16} color={c.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity onPress={handleLogout} className="flex-row items-center p-6">
            <View className="w-8 h-8 rounded-full bg-rose-900/20 items-center justify-center mr-4">
              <Feather name="log-out" size={16} color="#fb7185" />
            </View>
            <Text style={{ color: c.text }} className="text-sm font-medium flex-1">Logout</Text>
            <Feather name="chevron-right" size={16} color={c.textMuted} />
          </TouchableOpacity>
        </BlurView>
        
      </ScrollView>

    </SafeAreaView>
  );
}
