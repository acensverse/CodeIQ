import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import Animated, { FadeInDown, FadeInUp, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '@clerk/clerk-expo';
import { generateBatchInChunks } from '../../services/aiService';
import { useTheme } from '../../context/ThemeContext';

const TOPICS = [
  { id: 'python', name: 'Python', icon: '🐍' },
  { id: 'javascript', name: 'JavaScript', icon: '⚡' },
  { id: 'oops', name: 'OOPS', icon: '🏗️' },
  { id: 'dbms', name: 'DBMS', icon: '🗄️' },
  { id: 'complexity', name: 'Space and time complexity', icon: '⏱️' },
];

const DIFFICULTIES = ['Very Easy', 'Easy', 'Medium', 'Hard', 'Pro'];

export default function TopicScreen() {
  const { c } = useTheme();
  const [selectedTopic, setSelectedTopic] = useState(TOPICS[0].id);
  const [selectedDifficulty, setSelectedDifficulty] = useState('Medium');
  
  const [isBatchModalVisible, setIsBatchModalVisible] = useState(false);
  const [isGeneratingBatch, setIsGeneratingBatch] = useState(false);
  const [batchProgress, setBatchProgress] = useState(0);
  const [batchTarget, setBatchTarget] = useState(0);
  
  const { getToken } = useAuth();

  const handleStartQuiz = () => {
    router.push(`/quiz?topic=${selectedTopic}&difficulty=${selectedDifficulty}`);
  };

  const handlePrebuiltQuiz = () => {
    router.push(`/quiz?topic=${selectedTopic}&difficulty=${selectedDifficulty}&mode=prebuilt`);
  };

  const handleGenerateBatch = async (count: number) => {
    setBatchTarget(count);
    setBatchProgress(0);
    setIsGeneratingBatch(true);
    try {
      const token = await getToken({ template: 'supabase' });
      if (!token) throw new Error("Not authenticated");
      
      await generateBatchInChunks(selectedTopic, selectedDifficulty, count, token, (progress) => {
        setBatchProgress(progress);
      });
      
      setIsBatchModalVisible(false);
      Alert.alert("Success", `Successfully generated and saved ${count} questions to the database!`);
    } catch (err: any) {
      Alert.alert("Generation Failed", err.message);
    } finally {
      setIsGeneratingBatch(false);
      setBatchProgress(0);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bgAlt }}>
      <Stack.Screen options={{ headerShown: false }} />
      <View className="flex-1">
        <StatusBar style={c.statusBar} />
        <ScrollView 
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 40, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Topics List */}
          <Animated.View 
            entering={FadeInDown.duration(800).delay(200).springify()}
            className="mb-10"
          >
            <Text style={{ color: c.text }} className="text-xl font-extrabold mb-4 tracking-wide">
              Choose your Topics
            </Text>
            <View className="gap-y-3">
              {TOPICS.map((topic) => {
                const isActive = selectedTopic === topic.id;
                return (
                  <TouchableOpacity
                    key={topic.id}
                    activeOpacity={0.7}
                    onPress={() => setSelectedTopic(topic.id)}
                    style={isActive ? { backgroundColor: c.topicActive, borderColor: c.topicActiveBorder, borderWidth: 1 } : { backgroundColor: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.10)', borderWidth: 1 }}
                    className="flex-row items-center p-4 rounded-[20px]"
                  >
                    <View style={isActive ? { backgroundColor: c.topicIconActive } : { backgroundColor: 'rgba(255,255,255,0.10)' }} className="w-12 h-12 rounded-[14px] items-center justify-center mr-4">
                      <Text className="text-2xl">{topic.icon}</Text>
                    </View>
                    <Text style={{ color: isActive ? c.text : '#cbd5e1' }} className="font-bold text-base flex-1">
                      {topic.name}
                    </Text>
                    {isActive && (
                      <View className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500/50 items-center justify-center">
                        <Text className="text-emerald-400 text-[10px]">✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </Animated.View>

          {/* Difficulty Selector */}
          <Animated.View 
            entering={FadeInDown.duration(800).delay(400).springify()}
            className="mb-10"
          >
            <Text style={{ color: c.textMuted }} className="text-[10px] font-extrabold mb-4 uppercase tracking-[0.25em]">
              Difficulty Filter
            </Text>
            <View className="flex-row flex-wrap gap-3">
              {DIFFICULTIES.map((diff) => {
                const isActive = selectedDifficulty === diff;
                let colorClass = '';
                if (isActive) {
                  if (diff === 'Very Easy') colorClass = 'bg-cyan-500 border-cyan-400';
                  else if (diff === 'Easy') colorClass = 'bg-emerald-500 border-emerald-400';
                  else if (diff === 'Medium') colorClass = 'bg-amber-500 border-amber-400';
                  else if (diff === 'Hard') colorClass = 'bg-rose-500 border-rose-400';
                  else colorClass = 'bg-purple-600 border-purple-400';
                }
                
                return (
                  <TouchableOpacity
                    key={diff}
                    onPress={() => setSelectedDifficulty(diff)}
                    className={`px-5 py-3 rounded-xl border ${
                      isActive 
                        ? colorClass 
                        : 'bg-white/5 border-white/10'
                    }`}
                  >
                    <Text className={`font-bold ${isActive ? 'text-white' : 'text-slate-400'}`}>
                      {diff}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Animated.View>

          {/* Action Panel */}
          <Animated.View 
            entering={FadeInDown.duration(800).delay(600).springify()}
            className="w-full pb-8"
          >
            <TouchableOpacity 
              activeOpacity={0.8}
              onPress={handleStartQuiz}
              style={{ backgroundColor: c.quizBtn, paddingVertical: 18 }}
              className="rounded-2xl items-center justify-center mb-4"
            >
              <Text className="text-white font-extrabold text-base tracking-wide">
                Generate Question
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              activeOpacity={0.8}
              onPress={handlePrebuiltQuiz}
              style={{ backgroundColor: c.quizBtnBg, borderColor: c.quizBtnBorder, borderWidth: 1, paddingVertical: 18 }}
              className="rounded-2xl items-center justify-center"
            >
              <Text style={{ color: c.accentSoft }} className="font-extrabold text-base tracking-wide">
                Prebuilt Questions
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
        
        {/* Floating Action Button */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => setIsBatchModalVisible(true)}
          className="absolute bottom-10 right-6 w-16 h-16 rounded-full bg-amber-500 items-center justify-center shadow-lg border border-amber-400"
          style={{ shadowColor: '#f59e0b', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 10 }}
        >
          <Text className="text-3xl">✨</Text>
        </TouchableOpacity>

        {/* Batch Generation Modal */}
        <Modal
          visible={isBatchModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => !isGeneratingBatch && setIsBatchModalVisible(false)}
        >
          <View className="flex-1 bg-black/80 justify-end">
            <TouchableOpacity 
              className="flex-1" 
              activeOpacity={1} 
              onPress={() => !isGeneratingBatch && setIsBatchModalVisible(false)} 
            />
            
            <Animated.View 
              entering={SlideInDown.duration(400).springify()}
              exiting={SlideOutDown.duration(300)}
              className="bg-[#1a1c29] border-t border-white/10 rounded-t-[32px] p-6 pb-12 shadow-2xl"
            >
              <View className="w-12 h-1.5 bg-white/20 rounded-full self-center mb-6" />
              
              <Text className="text-white font-extrabold text-2xl mb-2 text-center">Batch AI Generation</Text>
              <Text className="text-slate-400 text-center mb-8 text-sm px-4 leading-relaxed">
                Automatically generate and save questions for {selectedTopic} ({selectedDifficulty}) to the global database.
              </Text>

              {isGeneratingBatch ? (
                <View className="items-center justify-center py-10">
                  <ActivityIndicator size="large" color="#f59e0b" />
                  <Text className="text-amber-400 font-bold mt-6 text-lg tracking-wide">Generating {batchProgress} / {batchTarget}...</Text>
                  <Text className="text-slate-500 mt-2 text-xs text-center px-8">This happens in the background. Do not close this screen.</Text>
                </View>
              ) : (
                <View className="flex-row flex-wrap justify-center gap-4">
                  {[5, 10, 20, 50, 100].map(count => (
                    <TouchableOpacity
                      key={count}
                      onPress={() => handleGenerateBatch(count)}
                      className="bg-white/5 border border-white/10 w-[30%] py-4 rounded-2xl items-center"
                    >
                      <Text className="text-white font-extrabold text-xl">{count}</Text>
                      <Text className="text-slate-500 text-[10px] uppercase font-bold mt-1">Questions</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </Animated.View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}
