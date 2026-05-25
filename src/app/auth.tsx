import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';

import { useAuth, useOAuth } from '@clerk/clerk-expo';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { useWarmUpBrowser } from '../hooks/useWarmUpBrowser';

WebBrowser.maybeCompleteAuthSession();

export default function HomeScreen() {
  // useWarmUpBrowser is a best practice for faster OAuth on Android
  useWarmUpBrowser();

  const { isSignedIn, signOut } = useAuth();
  const { startOAuthFlow } = useOAuth({ strategy: 'oauth_google' });
  const [emailText, setEmailText] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isSignOutLoading, setIsSignOutLoading] = useState(false);

  const handleSignOut = async () => {
    setIsSignOutLoading(true);
    try {
      await signOut();
    } finally {
      setIsSignOutLoading(false);
    }
  };

  const onSelectGoogleAuth = React.useCallback(async () => {
    setIsGoogleLoading(true);
    try {
      const { createdSessionId, setActive } = await startOAuthFlow({
        redirectUrl: Linking.createURL('/'),
      });
      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
      }
    } catch (err) {
      console.error('OAuth error', err);
    } finally {
      setIsGoogleLoading(false);
    }
  }, [startOAuthFlow]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#080710' }}>
      <View className="flex-1">
        <StatusBar style="light" />
        
        {/* Background Glowing Blobs */}
        <View className="absolute top-[-10%] left-[10%] right-[10%] h-[350px] bg-purple-600/10 rounded-full blur-3xl" />
        <View className="absolute bottom-[-10%] left-[-10%] w-[300px] h-[300px] bg-indigo-600/10 rounded-full blur-3xl" />

        <ScrollView 
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 20, paddingBottom: 20, flexGrow: 1, justifyContent: 'center' }}
          showsVerticalScrollIndicator={false}
          bounces={false}
          overScrollMode="never"
        >
          {/* Main Logo & Header */}
          <Animated.View 
            entering={FadeInUp.duration(800).springify()}
            className="items-center mb-8"
          >
            <View className="items-center justify-center mb-[-50px] mt-[-50px]">
              <View className="absolute w-20 h-20 rounded-full " />
              <Image 
                source={require('../../assets/images/splash.png')} 
                style={{ width: 250, height: 250, shadowColor: '#e8d6faff', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 20 }} 
                resizeMode="contain" 
              />
            </View>

            <Text className="text-4xl font-extrabold text-white text-center tracking-tight mb-3">
              Code Quiz AI
            </Text>
            
            <Text className="text-slate-300 text-center text-sm leading-relaxed px-4">
              Learn Python, JavaScript, OOPs etc with cinematic AI-powered explanations.
            </Text>
          </Animated.View>

          {/* Feature Highlights Cards */}
          <Animated.View 
            entering={FadeInDown.duration(800).delay(200).springify()}
            className="mb-8"
          >
            {/* AI Explanations Card */}
            <View className="bg-[#121422]/60 border border-white/10 rounded-[22px] p-5 flex-row items-center mb-4">
              <View className="w-12 h-12 rounded-[16px] bg-amber-500/10 border border-amber-500/30 items-center justify-center mr-4">
                <Text className="text-xl">💡</Text>
              </View>
              <View className="flex-1">
                <Text className="text-white font-bold text-base mb-1">AI Explanations</Text>
                <Text className="text-slate-400 text-xs leading-relaxed">
                  Understand concepts visually with microtask timelines & diagrams.
                </Text>
              </View>
            </View>

            {/* Weakness Tracking Card */}
            <View className="bg-[#121422]/60 border border-white/10 rounded-[22px] p-5 flex-row items-center mb-4">
              <View className="w-12 h-12 rounded-[16px] bg-rose-500/10 border border-rose-500/30 items-center justify-center mr-4">
                <Text className="text-xl">🎯</Text>
              </View>
              <View className="flex-1">
                <Text className="text-white font-bold text-base mb-1">Weakness Tracking</Text>
                <Text className="text-slate-400 text-xs leading-relaxed">
                  The AI adapts questions based on your mistakes.
                </Text>
              </View>
            </View>

            {/* Memory Tricks Card */}
            <View className="bg-[#121422]/60 border border-white/10 rounded-[22px] p-5 flex-row items-center mb-4">
              <View className="w-12 h-12 rounded-[16px] bg-pink-500/10 border border-pink-500/30 items-center justify-center mr-4">
                <Text className="text-xl">🧠</Text>
              </View>
              <View className="flex-1">
                <Text className="text-white font-bold text-base mb-1">Memory Tricks</Text>
                <Text className="text-slate-400 text-xs leading-relaxed">
                  Quick mnemonics & smart recall systems for interviews.
                </Text>
              </View>
            </View>
          </Animated.View>

          {/* Action Panel */}
          <Animated.View 
            entering={FadeInDown.duration(800).delay(400).springify()}
            className="w-full mt-2"
          >
            {isSignedIn ? (
              <View>
                <TouchableOpacity 
                  activeOpacity={0.8}
                  onPress={() => router.push(`/dashboard`)}
                  className="bg-[#5f48f4] rounded-2xl py-4 items-center justify-center mb-4"
                >
                  <Text className="text-white font-extrabold text-base tracking-wide">
                    Start Your First Quiz
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  activeOpacity={0.8}
                  onPress={handleSignOut}
                  disabled={isSignOutLoading}
                  className="rounded-2xl py-3 items-center justify-center border border-rose-500/30 bg-rose-500/10"
                >
                  {isSignOutLoading ? (
                    <ActivityIndicator color="#fb7185" />
                  ) : (
                    <Text className="text-rose-400 font-bold text-sm tracking-wide">
                      Sign Out
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              <View>
                <View className="mb-4">
                  <TextInput
                    autoCapitalize="none"
                    value={emailText}
                    placeholder="Enter your email address"
                    placeholderTextColor="#475569"
                    onChangeText={setEmailText}
                    className="bg-white/5 border border-white/10 rounded-2xl p-4 text-white font-medium mb-3"
                  />
                  <TouchableOpacity 
                    activeOpacity={0.7}
                    onPress={() => router.push({ pathname: '/login', params: { email: emailText } })}
                    className="bg-[#5f48f4] rounded-2xl py-4 flex-row items-center justify-center shadow-lg"
                  >
                    <Text className="text-white font-extrabold text-base tracking-wide">
                      Continue with Email
                    </Text>
                  </TouchableOpacity>
                </View>

                <View className="flex-row items-center justify-center my-4">
                  <View className="flex-1 h-[1px] bg-white/10" />
                  <Text className="text-gray-500 px-4 text-xs font-bold uppercase tracking-wider">OR</Text>
                  <View className="flex-1 h-[1px] bg-white/10" />
                </View>

                <TouchableOpacity 
                  activeOpacity={0.8}
                  onPress={onSelectGoogleAuth}
                  disabled={isGoogleLoading}
                  className="bg-white rounded-2xl h-[56px] flex-row items-center justify-center shadow-lg border border-gray-200 w-full"
                >
                  {isGoogleLoading ? (
                    <ActivityIndicator color="#0f172a" />
                  ) : (
                    <>
                      <View className="mr-3">
                        <Image 
                          source={{ uri: 'https://img.icons8.com/color/48/google-logo.png' }} 
                          style={{ width: 24, height: 24 }} 
                          resizeMode="contain"
                        />
                      </View>
                      <Text className="text-slate-900 font-extrabold text-base tracking-wide">
                        Continue with Google
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </Animated.View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
