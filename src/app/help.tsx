import React from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, Alert, Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { BlurView } from 'expo-blur';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Feather from '@expo/vector-icons/Feather';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useTheme } from '../context/ThemeContext';

export default function HelpScreen() {
  const { c, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const ROWS: { label: string; icon: string; iconColor: string; iconBg: string; onPress?: () => void }[] = [
    {
      label: 'FAQs',
      icon: 'frequently-asked-questions',
      iconColor: '#3b82f6',
      iconBg: 'rgba(59,130,246,0.15)',
      onPress: () => Alert.alert('FAQs', 'Coming soon!'),
    },
    {
      label: 'Contact Support',
      icon: 'email-outline',
      iconColor: '#10b981',
      iconBg: 'rgba(16,185,129,0.15)',
      onPress: () => Linking.openURL('mailto:support@codeit.com'),
    },
    {
      label: 'Report an Issue',
      icon: 'bug-outline',
      iconColor: '#f97316',
      iconBg: 'rgba(249,115,22,0.15)',
      onPress: () => Alert.alert('Report an Issue', 'Coming soon!'),
    },
    {
      label: 'Feature Request',
      icon: 'lightbulb-outline',
      iconColor: '#eab308',
      iconBg: 'rgba(234,179,8,0.15)',
      onPress: () => Alert.alert('Feature Request', 'Coming soon!'),
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style={c.statusBar} />

      <View className="absolute top-[10%] left-[-20%] w-72 h-72 bg-blue-600/30 rounded-full blur-[100px]" />
      <View className="absolute bottom-[20%] right-[-10%] w-80 h-80 bg-purple-600/20 rounded-full blur-[100px]" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: Math.max(insets.top + 16, 24), paddingBottom: insets.bottom + 40 }}
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(400).springify()}
          style={{ marginBottom: 28 }}>
          <Text style={{ color: c.text, fontSize: 26, fontWeight: '900', letterSpacing: -0.5 }}>Help & Support</Text>
        </Animated.View>

        {/* Help Options Card */}
        <Animated.View entering={FadeInDown.duration(400).delay(80).springify()}>
          <BlurView
            intensity={isDark ? 30 : 50}
            tint={isDark ? 'dark' : 'light'}
            style={{ borderRadius: 24, borderWidth: 1, borderColor: c.border, overflow: 'hidden',
              backgroundColor: isDark ? 'rgba(15,12,30,0.65)' : 'rgba(255,255,255,0.6)' }}
          >
            {ROWS.map((row, idx) => (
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
                <View style={{ width: 36, height: 36, borderRadius: 11, backgroundColor: row.iconBg,
                  alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
                  <MaterialCommunityIcons name={row.icon as any} size={20} color={row.iconColor} />
                </View>
                <Text style={{ color: c.text, fontSize: 14, fontWeight: '600', flex: 1 }}>{row.label}</Text>
                <Feather name="chevron-right" size={16} color={c.textMuted} />
              </TouchableOpacity>
            ))}
          </BlurView>
        </Animated.View>

        {/* Bottom Quote */}
        <Animated.View entering={FadeInDown.duration(400).delay(160).springify()}
          style={{ alignItems: 'center', marginTop: 40, marginBottom: 8 }}>
          <Text style={{ color: c.textMuted, fontSize: 14, fontStyle: 'italic', textAlign: 'center', paddingHorizontal: 24 }}>
            "We're here to help you"
          </Text>
        </Animated.View>

        {/* Support Email */}
        <Animated.View entering={FadeInDown.duration(400).delay(220).springify()}
          style={{ alignItems: 'center' }}>
          <TouchableOpacity
            onPress={() => Linking.openURL('mailto:support@codeit.com')}
            style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 24,
              borderRadius: 16, backgroundColor: c.accentBg, borderWidth: 1, borderColor: c.accentBorder }}
          >
            <Feather name="mail" size={16} color={c.accentSoft} />
            <Text style={{ color: c.accentSoft, fontSize: 14, fontWeight: '700', marginLeft: 8 }}>support@codeit.com</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
}
