import React from 'react';
import { View, Text } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { AIAnalysis } from '../constants/mockQuizData';
import { useTheme } from '../context/ThemeContext';

interface InteractiveResultBoxProps {
  isCorrect: boolean;
  analysis: AIAnalysis;
  weakPointAnalysis?: string;
  visible: boolean;
}

export default function InteractiveResultBox({ isCorrect, analysis, weakPointAnalysis, visible }: InteractiveResultBoxProps) {
  const { c, isDark } = useTheme();
  if (!visible) return null;

  const card = isDark ? c.card : '#ffffff';
  const border = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
  const textMuted = isDark ? '#94a3b8' : '#64748b';
  const textBody = isDark ? '#e2e8f0' : '#334155';

  return (
    <Animated.View
      entering={FadeInDown.duration(400).springify()}
      style={{ marginTop: 24, padding: 20, borderRadius: 24, borderWidth: 1, borderColor: border, backgroundColor: card }}
    >
      <View style={{ marginBottom: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: border, paddingBottom: 16 }}>
        <Text style={{ fontSize: 22, fontWeight: '800', color: isCorrect ? '#10b981' : '#ef4444' }}>
          {isCorrect ? '🎯 Correct!' : '❌ Incorrect!'}
        </Text>
      </View>

      {!isCorrect && weakPointAnalysis && (
        <View style={{ marginBottom: 24, backgroundColor: isDark ? 'rgba(239,68,68,0.1)' : '#fef2f2', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: isDark ? 'rgba(239,68,68,0.1)' : '#fecaca' }}>
          <Text style={{ color: '#ef4444', fontWeight: '700', fontSize: 12, letterSpacing: 1, marginBottom: 8 }}>YOUR WEAK POINT</Text>
          <Text style={{ color: textBody, lineHeight: 22, fontSize: 15 }}>{weakPointAnalysis}</Text>
        </View>
      )}

      <View style={{ marginBottom: 24, backgroundColor: isDark ? 'rgba(16,185,129,0.1)' : '#f0fdf4', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: isDark ? 'rgba(16,185,129,0.1)' : '#bbf7d0' }}>
        <Text style={{ color: '#10b981', fontWeight: '700', fontSize: 12, letterSpacing: 1, marginBottom: 8 }}>CORRECT ANSWER</Text>
        <View style={{ backgroundColor: isDark ? '#0b0f19' : '#f8fafc', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: isDark ? 'rgba(16,185,129,0.2)' : 'rgba(0,0,0,0.06)' }}>
          <Text style={{ color: isDark ? '#a7f3d0' : '#166534', fontFamily: 'monospace', fontSize: 15 }}>{analysis.correctAnswer}</Text>
        </View>
      </View>

      <View style={{ marginBottom: 24, backgroundColor: isDark ? 'rgba(99,102,241,0.1)' : '#eef2ff', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: isDark ? 'rgba(99,102,241,0.1)' : '#c7d2fe' }}>
        <Text style={{ color: '#818cf8', fontWeight: '700', fontSize: 12, letterSpacing: 1, marginBottom: 8 }}>💡 KEY TRICK</Text>
        <Text style={{ color: textBody, lineHeight: 22, fontSize: 15 }}>{analysis.keyTrick}</Text>
      </View>

      <View style={{ marginBottom: 24, backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : '#f8fafc', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: isDark ? 'rgba(255,255,255,0.04)' : '#e2e8f0' }}>
        <Text style={{ color: textMuted, fontWeight: '700', fontSize: 12, letterSpacing: 1, marginBottom: 8 }}>📝 EXPLANATION</Text>
        <Text style={{ color: textBody, lineHeight: 22, fontSize: 15 }}>{analysis.explanation}</Text>
      </View>

      <View style={{ backgroundColor: isDark ? 'rgba(245,158,11,0.1)' : '#fffbeb', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: isDark ? 'rgba(245,158,11,0.1)' : '#fde68a' }}>
        <Text style={{ color: '#f59e0b', fontWeight: '700', fontSize: 12, letterSpacing: 1, marginBottom: 8 }}>🧠 TRICK TO REMEMBER</Text>
        <Text style={{ color: textBody, fontStyle: 'italic', fontSize: 15, lineHeight: 22 }}>"{analysis.trickToRemember}"</Text>
      </View>
    </Animated.View>
  );
}
