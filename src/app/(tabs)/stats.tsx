import React from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useTheme } from '../../context/ThemeContext';

export default function StatsScreen() {
  const { c } = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg, justifyContent: 'center', alignItems: 'center' }}>
      <StatusBar style={c.statusBar} />
      <Text style={{ color: c.text }} className="text-2xl font-bold">Stats Coming Soon</Text>
    </SafeAreaView>
  );
}
