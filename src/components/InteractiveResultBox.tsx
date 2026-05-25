import React from 'react';
import { View, Text } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { AIAnalysis } from '../constants/mockQuizData';

interface InteractiveResultBoxProps {
  isCorrect: boolean;
  analysis: AIAnalysis;
  weakPointAnalysis?: string;
  visible: boolean;
}

export default function InteractiveResultBox({ isCorrect, analysis, weakPointAnalysis, visible }: InteractiveResultBoxProps) {
  if (!visible) return null;

  return (
    <Animated.View 
      entering={FadeInDown.duration(400).springify()}
      className="mt-6 p-5 rounded-3xl border border-white/15 shadow-xl"
    >
      <View className="mb-5 flex-row items-center justify-center border-b border-white/10 pb-4">
        <Text className={`text-2xl font-extrabold tracking-wide ${isCorrect ? 'text-emerald-400' : 'text-rose-400'}`}>
          {isCorrect ? '🎯 Correct!' : '❌ Incorrect!'}
        </Text>
      </View>

      {!isCorrect && weakPointAnalysis && (
        <View className="mb-6 bg-rose-500/10 p-4 rounded-2xl border-2px border-rose-500/10">
          <Text className="text-rose-400 font-bold text-sm uppercase tracking-wider mb-2">Your Weak Point</Text>
          <Text className="text-rose-50 leading-relaxed text-base">{weakPointAnalysis}</Text>
        </View>
      )}

      {/* Correct Answer is requested to be green and terminal-like if it's code */}
      <View className="mb-6 bg-emerald-500/10 p-4 rounded-2xl border-2px border-emerald-500/10">
        <Text className="text-emerald-400 font-bold text-sm uppercase tracking-wider mb-2">Correct Answer</Text>
        {/* Render as a terminal-like block */}
        <View className="bg-[#0b0f19] p-3 rounded-xl border border-emerald-500/20">
          <Text className="text-emerald-100 font-mono text-base">{analysis.correctAnswer}</Text>
        </View>
      </View>

      <View className="mb-6 bg-indigo-500/10 p-4 rounded-2xl border-2px border-indigo-500/10">
        <Text className="text-indigo-400 font-bold text-sm uppercase tracking-wider mb-2">💡 Key Trick</Text>
        <Text className="text-indigo-50 leading-relaxed text-base">{analysis.keyTrick}</Text>
      </View>

      <View className="mb-6 bg-white/5 p-4 rounded-2xl border-2px border-white/5">
        <Text className="text-gray-300 font-bold text-sm uppercase tracking-wider mb-2">📝 Explanation</Text>
        <Text className="text-gray-100 leading-relaxed text-base">{analysis.explanation}</Text>
      </View>

      <View className="bg-amber-500/10 p-4 rounded-2xl border-2px border-amber-500/10 shadow-[0px_0px_25px_rgba(245,158,11,0.35)]">
        <Text className="text-amber-400 font-bold text-sm uppercase tracking-wider mb-2">🧠 Trick to Remember</Text>
        <Text className="text-amber-50 font-medium italic text-base leading-relaxed">"{analysis.trickToRemember}"</Text>
      </View>
    </Animated.View>
  );
}
