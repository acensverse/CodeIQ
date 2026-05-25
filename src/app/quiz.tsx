import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { QuizOption, QuizQuestion } from '../constants/mockQuizData';
import { generateCodingProblem, fetchWeakPointAnalysis, fetchGlobalPrebuiltQuestion } from '../services/aiService';
import { useAuth } from '@clerk/clerk-expo';
import QuizQuestionComponent from '../components/QuizQuestion';
import InteractiveResultBox from '../components/InteractiveResultBox';

export default function QuizScreen() {
  const { topic, difficulty, mode } = useLocalSearchParams<{ topic: string, difficulty: string, mode?: string }>();
  
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [seenIds, setSeenIds] = useState<string[]>([]);
  
  const { getToken, userId } = useAuth();
  
  const [selectedOption, setSelectedOption] = useState<QuizOption | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [weakPoint, setWeakPoint] = useState<string | undefined>(undefined);
  const [analyzing, setAnalyzing] = useState(false);
  const [showInsights, setShowInsights] = useState(false);

  const loadQuestion = async () => {
    try {
      setLoading(true);
      setError(null);
      setSelectedOption(null);
      setIsSubmitted(false);
      setWeakPoint(undefined);
      setShowInsights(false);
      
      const clerkToken = await getToken({ template: 'supabase' }) || undefined;
      
      let q: QuizQuestion;
      if (mode === 'prebuilt') {
        q = await fetchGlobalPrebuiltQuestion(topic || 'Python', difficulty || 'Medium', seenIds);
      } else {
        q = await generateCodingProblem(topic || 'Python', difficulty || 'Medium', clerkToken);
      }

      // Randomize the options so they aren't always in the same order
      if (q && q.options) {
        q.options = [...q.options].sort(() => Math.random() - 0.5);
      }

      setQuestion(q);
      setSeenIds(prev => [...prev, q.id]);
    } catch (err: any) {
      setError(err.message || 'Failed to generate question');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuestion();
  }, []);

  const handleSubmit = async () => {
    if (!selectedOption || !question) return;
    setIsSubmitted(true);

    if (!selectedOption.isCorrect) {
      setAnalyzing(true);
      setShowInsights(true); // Automatically show insights if wrong
      try {
        const analysis = await fetchWeakPointAnalysis(question, selectedOption.id);
        setWeakPoint(analysis);
      } catch (err) {
        console.error(err);
        setWeakPoint("Failed to analyze your weak point with the AI. Ensure your API keys are correct.");
      } finally {
        setAnalyzing(false);
      }
    } else {
      setShowInsights(true); // Optionally show insights on correct answer too
      // Increment real user stats when they get it right!
      if (userId) {
        import('../services/statsService').then(({ incrementQuestionsSolved }) => {
          incrementQuestionsSolved(userId, topic || 'Python');
        });
      }
    }
  };

  const handleNext = () => {
    setQuestionNumber(prev => prev + 1);
    loadQuestion();
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#080710' }}>
        <Stack.Screen options={{ headerShown: false }} />
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#5f48f4" />
          <Text className="mt-4 text-indigo-200 font-medium tracking-wide">
            {mode === 'prebuilt' ? "Fetching question from database..." : "AI is generating a unique question..."}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !question) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#080710' }}>
        <Stack.Screen options={{ headerShown: false }} />
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-rose-400 text-center mb-4 font-bold text-xl tracking-wide">Oops! Something went wrong.</Text>
          <Text className="text-gray-400 text-center mb-8 text-base">{error}</Text>
          <TouchableOpacity onPress={loadQuestion} className="bg-[#5f48f4] px-8 py-4 rounded-2xl w-full items-center">
            <Text className="text-white font-bold text-lg">Try Again</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.back()} className="mt-6">
            <Text className="text-indigo-400 font-medium text-base">Go Back Home</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const isCorrect = selectedOption?.isCorrect ?? false;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#080710' }}>
      <Stack.Screen options={{ headerShown: false }} />
      <View className="flex-1">
        <ScrollView className="flex-1 px-5 py-6" contentContainerStyle={{ paddingBottom: 40 }}>
        
        {/* Header Section */}
        <View className="flex-row justify-between items-start mb-8">
          <View className="flex-1">
            <Text className="text-indigo-400 font-bold text-xs uppercase tracking-widest mb-1">Question {questionNumber} • {question.language}</Text>
            <Text className="text-white font-extrabold text-2xl tracking-tight leading-tight">{question.title}</Text>
          </View>
          
          <TouchableOpacity 
            onPress={() => isSubmitted && setShowInsights(!showInsights)}
            disabled={!isSubmitted}
            className={`w-12 h-12 rounded-2xl items-center justify-center border transition-all ${isSubmitted ? 'bg-amber-500/20 border-amber-400/50' : 'bg-white/5 border-white/10 opacity-50'}`}
          >
            <Text className="text-xl">💡</Text>
          </TouchableOpacity>
        </View>

        <QuizQuestionComponent 
          question={question} 
          selectedOptionId={selectedOption?.id ?? null}
          onSelectOption={setSelectedOption}
          isSubmitted={isSubmitted}
        />

        {isSubmitted && (
          analyzing ? (
            <View className="mt-6 p-6 rounded-[32px] bg-indigo-900/20 border border-indigo-500/20 items-center justify-center">
              <ActivityIndicator color="#5f48f4" size="large" />
              <Text className="mt-4 text-indigo-200 font-medium tracking-wide text-center">AI is analyzing your answer...</Text>
            </View>
          ) : (
            <InteractiveResultBox 
              isCorrect={isCorrect} 
              analysis={question.analysis} 
              weakPointAnalysis={weakPoint}
              visible={showInsights}
            />
          )
        )}

        {/* Footer Buttons */}
        <View className="mt-10">
          {!isSubmitted ? (
            <TouchableOpacity 
              onPress={handleSubmit}
              disabled={!selectedOption}
              className={`p-5 rounded-2xl items-center ${selectedOption ? 'bg-[#5f48f4]' : 'bg-white/5 opacity-50'}`}
            >
              <Text className={`text-lg font-bold tracking-wide ${selectedOption ? 'text-white' : 'text-gray-500'}`}>Submit Answer</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity 
              onPress={handleNext}
              className="p-5 rounded-2xl items-center bg-[#5f48f4]"
            >
              <Text className="text-lg font-bold text-white tracking-wide">Next Question</Text>
            </TouchableOpacity>
          )}
        </View>

        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
