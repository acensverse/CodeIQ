import React from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, Alert, Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { BlurView } from 'expo-blur';
import Animated, { FadeInDown, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import Feather from '@expo/vector-icons/Feather';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useTheme } from '../context/ThemeContext';

function CustomToggle({ value, onToggle, isDark }: { value: boolean; onToggle: () => void; isDark: boolean }) {
  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: withTiming(value ? 20 : 0, { duration: 200 }) }],
  }));
  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={onToggle}
      style={{
        width: 45,
        height: 26,
        borderRadius: 13,
        backgroundColor: value ? '#5f48f4' : (isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.12)'),
        padding: 3,
        justifyContent: 'center',
      }}
    >
      <Animated.View
        style={[
          {
            width: 20,
            height: 20,
            borderRadius: 10,
            backgroundColor: '#fff',
          },
          thumbStyle,
        ]}
      />
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const { c, isDark, toggleTheme } = useTheme();
  const insets = useSafeAreaInsets();

  const ROWS: { label: string; icon: string; iconColor: string; iconBg: string; onPress?: () => void; right?: React.ReactNode }[] = [
    {
      label: 'Help and Support',
      icon: 'help-circle-outline',
      iconColor: '#a855f7',
      iconBg: 'rgba(168,85,247,0.15)',
      onPress: () => router.push('/help'),
    },
    {
      label: 'Privacy Policy',
      icon: 'shield-account-outline',
      iconColor: '#10b981',
      iconBg: 'rgba(16,185,129,0.15)',
      onPress: () => Linking.openURL('https://example.com/privacy'),
    },
    {
      label: 'Terms & Conditions',
      icon: 'file-document-outline',
      iconColor: '#3b82f6',
      iconBg: 'rgba(59,130,246,0.15)',
      onPress: () => Linking.openURL('https://example.com/terms'),
    },
    {
      label: 'App Language',
      icon: 'translate',
      iconColor: '#a855f7',
      iconBg: 'rgba(168,85,247,0.15)',
      right: (
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ color: c.textMuted, fontSize: 13, marginRight: 4 }}>English</Text>
          <Feather name="chevron-right" size={15} color={c.textMuted} />
        </View>
      ),
    },
    {
      label: 'Dark Mode',
      icon: isDark ? 'weather-night' : 'weather-sunny',
      iconColor: isDark ? '#818cf8' : '#eab308',
      iconBg: isDark ? 'rgba(129,140,248,0.15)' : 'rgba(234,179,8,0.15)',
      right: (
        <CustomToggle value={isDark} onToggle={toggleTheme} isDark={isDark} />
      ),
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style={c.statusBar} />

      {/* Ambient glow */}
      <View className="absolute top-[10%] left-[-20%] w-72 h-72 bg-blue-600/30 rounded-full blur-[100px]" />
      <View className="absolute bottom-[20%] right-[-10%] w-80 h-80 bg-purple-600/20 rounded-full blur-[100px]" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: Math.max(insets.top + 16, 24), paddingBottom: insets.bottom + 40 }}
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(400).springify()}
          style={{ marginBottom: 28 }}>
          <Text style={{ color: c.text, fontSize: 26, fontWeight: '900', letterSpacing: -0.5 }}>Settings</Text>
        </Animated.View>

        {/* Settings Card */}
        <Animated.View entering={FadeInDown.duration(400).delay(80).springify()}>
          <BlurView
            intensity={isDark ? 30 : 50}
            tint={isDark ? 'dark' : 'light'}
            style={{ borderRadius: 24, borderWidth: 1, borderColor: c.border, overflow: 'hidden',
              backgroundColor: isDark ? 'rgba(15,12,30,0.65)' : 'rgba(255,255,255,0.6)' }}
          >
            {ROWS.map((row, idx) => {
              const rowContent = (
                <>
                  <View style={{ width: 36, height: 36, borderRadius: 11, backgroundColor: row.iconBg,
                    alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
                    <MaterialCommunityIcons name={row.icon as any} size={20} color={row.iconColor} />
                  </View>
                  <Text style={{ color: c.text, fontSize: 14, fontWeight: '600', flex: 1 }}>{row.label}</Text>
                  {row.right ? row.right : (
                    <Feather name="chevron-right" size={16} color={c.textMuted} />
                  )}
                </>
              );

              return row.onPress ? (
                <TouchableOpacity
                  key={row.label}
                  activeOpacity={0.65}
                  onPress={row.onPress}
                  style={{
                    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 17,
                    borderBottomWidth: idx < ROWS.length - 1 ? 1 : 0,
                    borderBottomColor: c.border,
                  }}
                >
                  {rowContent}
                </TouchableOpacity>
              ) : (
                <View
                  key={row.label}
                  style={{
                    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 17,
                    borderBottomWidth: idx < ROWS.length - 1 ? 1 : 0,
                    borderBottomColor: c.border,
                  }}
                >
                  {rowContent}
                </View>
              );
            })}
          </BlurView>
        </Animated.View>

        {/* App version */}
        <Animated.View entering={FadeInDown.duration(400).delay(160).springify()}
          style={{ alignItems: 'center', marginTop: 24, marginBottom: 8 }}>
          <Text style={{ color: c.textMuted, fontSize: 12 }}>CodeIQ v1.0.0</Text>
        </Animated.View>

      </ScrollView>
    </View>
  );
}
