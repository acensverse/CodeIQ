import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { QuizQuestion as QuizQuestionType, QuizOption } from '../constants/mockQuizData';

interface QuizQuestionProps {
  question: QuizQuestionType;
  selectedOptionId: string | null;
  onSelectOption: (option: QuizOption) => void;
  isSubmitted: boolean;
}

export default function QuizQuestion({ question, selectedOptionId, onSelectOption, isSubmitted }: QuizQuestionProps) {
  return (
    <View className="mb-4">
      {question.codeSnippet && (
        <View className="bg-[#0f172a] border border-indigo-500/30 rounded-2xl mb-8 overflow-hidden shadow-2xl">
          <View className="bg-[#1e293b] px-4 py-2 border-b border-indigo-500/30 flex-row items-center gap-1.5">
            <View className="w-3 h-3 rounded-full bg-rose-500/80" />
            <View className="w-3 h-3 rounded-full bg-amber-500/80" />
            <View className="w-3 h-3 rounded-full bg-emerald-500/80" />
            <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-widest ml-2">Code Snippet</Text>
          </View>
          <View className="p-5">
            <Text className="text-indigo-100 font-mono text-sm leading-relaxed tracking-wider">{question.codeSnippet}</Text>
          </View>
        </View>
      )}

      <View className="flex-col gap-y-3">
        {question.options.map((option) => {
          const isSelected = selectedOptionId === option.id;
          
          let borderClass = 'border-white/5';
          let bgClass = 'bg-white/5';
          let textClass = 'text-gray-300';
          let showCheckmark = false;
          
          if (isSelected) {
            borderClass = 'border-indigo-500/50';
            bgClass = 'bg-indigo-900/30';
            textClass = 'text-white font-bold';
          }
          
          // If submitted, show the correct/incorrect states
          if (isSubmitted) {
            if (option.isCorrect) {
              borderClass = 'border-emerald-500/50';
              bgClass = 'bg-emerald-900/20';
              textClass = 'text-emerald-50 font-bold';
              showCheckmark = true;
            } else if (isSelected && !option.isCorrect) {
              borderClass = 'border-rose-500/50';
              bgClass = 'bg-rose-900/20';
              textClass = 'text-rose-100 font-bold';
            }
          }

          return (
            <TouchableOpacity
              key={option.id}
              disabled={isSubmitted}
              onPress={() => onSelectOption(option)}
              className={`p-5 rounded-2xl border-2 flex-row justify-between items-center ${borderClass} ${bgClass}`}
            >
              <Text className={`text-base ${textClass} flex-1 mr-4`}>
                {option.text}
              </Text>
              
              {showCheckmark && (
                <View className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/50 items-center justify-center">
                  <Text className="text-emerald-400 text-sm">✓</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
