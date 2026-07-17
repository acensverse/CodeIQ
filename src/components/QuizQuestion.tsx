import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { QuizQuestion as QuizQuestionType, QuizOption } from '../constants/mockQuizData';
import { useTheme } from '../context/ThemeContext';

interface QuizQuestionProps {
  question: QuizQuestionType;
  selectedOptionId: string | null;
  onSelectOption: (option: QuizOption) => void;
  isSubmitted: boolean;
  showResults?: boolean;
}

export default function QuizQuestion({ question, selectedOptionId, onSelectOption, isSubmitted, showResults = true }: QuizQuestionProps) {
  const { c, isDark } = useTheme();

  const codeBg = isDark ? '#1e293b' : '#f1f5f9';
  const codeHeaderBg = isDark ? '#0f172a' : '#e2e8f0';
  const codeText = isDark ? '#e2e8f0' : '#334155';
  const codeBorder = isDark ? 'rgba(99,102,241,0.3)' : 'rgba(148,163,184,0.4)';

  return (
    <View style={{ marginBottom: 16 }}>
      {question.codeSnippet && (
        <View style={{ backgroundColor: codeHeaderBg, borderWidth: 1, borderColor: codeBorder, borderRadius: 16, marginBottom: 32, overflow: 'hidden' }}>
          <View style={{ backgroundColor: codeBg, paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: codeBorder, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#ef4444' }} />
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#f59e0b' }} />
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#10b981' }} />
            <Text style={{ color: c.textMuted, fontSize: 10, fontWeight: '700', letterSpacing: 1, marginLeft: 8 }}>CODE SNIPPET</Text>
          </View>
          <View style={{ padding: 20 }}>
            <Text style={{ color: codeText, fontFamily: 'monospace', fontSize: 13, lineHeight: 22 }}>{question.codeSnippet}</Text>
          </View>
        </View>
      )}

      <View style={{ gap: 12 }}>
        {question.options.map((option) => {
          const isSelected = selectedOptionId === option.id;

          let borderColor = c.border;
          let bgColor = c.card;
          let textColor = c.text;
          let showCheckmark = false;

          if (showResults && isSelected) {
            borderColor = c.accent;
            bgColor = isDark ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,0.08)';
            textColor = c.text;
          }

          if (showResults && isSubmitted) {
            if (option.isCorrect) {
              borderColor = '#10b981';
              bgColor = isDark ? 'rgba(16,185,129,0.15)' : 'rgba(16,185,129,0.08)';
              textColor = '#10b981';
              showCheckmark = true;
            } else if (isSelected && !option.isCorrect) {
              borderColor = '#ef4444';
              bgColor = isDark ? 'rgba(239,68,68,0.15)' : 'rgba(239,68,68,0.08)';
              textColor = '#ef4444';
            }
          }

          return (
            <TouchableOpacity
              key={option.id}
              disabled={isSubmitted}
              onPress={() => onSelectOption(option)}
              style={{ padding: 20, borderRadius: 16, borderWidth: 2, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderColor, backgroundColor: bgColor }}
            >
              <Text style={{ fontSize: 15, color: textColor, flex: 1, marginRight: 16, fontWeight: (showResults && (isSelected || isSubmitted)) ? '700' : '400' }}>
                {option.text}
              </Text>

              {showCheckmark && (
                <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(16,185,129,0.2)', borderWidth: 1, borderColor: 'rgba(16,185,129,0.5)', alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: '#10b981', fontSize: 14 }}>✓</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
