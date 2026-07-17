import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";

import { useAuth, useOAuth } from "@clerk/clerk-expo";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { useWarmUpBrowser } from "../hooks/useWarmUpBrowser";

WebBrowser.maybeCompleteAuthSession();

export default function HomeScreen() {
  // useWarmUpBrowser is a best practice for faster OAuth on Android
  useWarmUpBrowser();

  const { isDark, c } = useTheme();
  const { isSignedIn, signOut, isLoaded } = useAuth();
  const { startOAuthFlow } = useOAuth({ strategy: "oauth_google" });
  const [emailText, setEmailText] = useState("");

  // If already signed in, go to dashboard (handles OAuth redirect back to /auth)
  useEffect(() => {
    if (isLoaded && isSignedIn) {
      router.replace('/dashboard');
    }
  }, [isLoaded, isSignedIn]);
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
      const redirectUrl = Platform.OS === 'web'
        ? window.location.href
        : Linking.createURL("/");
      const { createdSessionId, setActive } = await startOAuthFlow({ redirectUrl });
      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
        router.replace('/dashboard');
      }
    } catch (err) {
      console.error("OAuth error", err);
    } finally {
      setIsGoogleLoading(false);
    }
  }, [startOAuthFlow]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <View className="flex-1">
        <StatusBar style={c.statusBar} />

        {/* ── Ambient Glow ── */}
        <View className="absolute top-[10%] left-[-20%] w-72 h-72 bg-blue-600/30 rounded-full blur-[100px]" />
        <View className="absolute bottom-[20%] right-[-10%] w-80 h-80 bg-purple-600/20 rounded-full blur-[100px]" />

        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            paddingHorizontal: 24,
            paddingTop: 20,
            paddingBottom: 20,
            flexGrow: 1,
            justifyContent: "center",
          }}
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
                source={require("../../assets/images/splash.png")}
                style={{
                  width: 250,
                  height: 250,
                  shadowColor: c.accent,
                  shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: 0.5,
                  shadowRadius: 20,
                }}
                resizeMode="contain"
              />
            </View>

            <Text
              style={{ color: c.text }}
              className="text-4xl font-extrabold text-center tracking-tight mb-3"
            >
              Code Quiz AI
            </Text>

            <Text
              style={{ color: c.textSub }}
              className="text-center text-sm leading-relaxed px-4"
            >
              Learn Python, JavaScript, OOPs etc with cinematic AI-powered
              explanations.
            </Text>
          </Animated.View>

          {/* Feature Highlights Cards */}
          <Animated.View
            entering={FadeInDown.duration(800).delay(200).springify()}
            className="mb-8"
          >
            {/* AI Explanations Card */}
            <View
              style={{
                backgroundColor: isDark
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(255,255,255,0.72)",
                borderColor: c.border,
                borderWidth: 1,
              }}
              className="rounded-[22px] p-5 flex-row items-center mb-4"
            >
              <View
                style={{
                  backgroundColor: isDark
                    ? "rgba(251,191,36,0.15)"
                    : "rgba(251,191,36,0.1)",
                  borderColor: isDark
                    ? "rgba(251,191,36,0.3)"
                    : "rgba(251,191,36,0.3)",
                  borderWidth: 1,
                }}
                className="w-12 h-12 rounded-[16px] items-center justify-center mr-4"
              >
                <Text className="text-xl">💡</Text>
              </View>
              <View className="flex-1">
                <Text
                  style={{ color: c.text }}
                  className="font-bold text-base mb-1"
                >
                  AI Explanations
                </Text>
                <Text
                  style={{ color: c.textSub }}
                  className="text-xs leading-relaxed"
                >
                  Understand concepts visually with microtask timelines &
                  diagrams.
                </Text>
              </View>
            </View>

            {/* Weakness Tracking Card */}
            <View
              style={{
                backgroundColor: isDark
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(255,255,255,0.72)",
                borderColor: c.border,
                borderWidth: 1,
              }}
              className="rounded-[22px] p-5 flex-row items-center mb-4"
            >
              <View
                style={{
                  backgroundColor: isDark
                    ? "rgba(251,113,133,0.15)"
                    : "rgba(251,113,133,0.1)",
                  borderColor: isDark
                    ? "rgba(251,113,133,0.3)"
                    : "rgba(251,113,133,0.3)",
                  borderWidth: 1,
                }}
                className="w-12 h-12 rounded-[16px] items-center justify-center mr-4"
              >
                <Text className="text-xl">🎯</Text>
              </View>
              <View className="flex-1">
                <Text
                  style={{ color: c.text }}
                  className="font-bold text-base mb-1"
                >
                  Weakness Tracking
                </Text>
                <Text
                  style={{ color: c.textSub }}
                  className="text-xs leading-relaxed"
                >
                  The AI adapts questions based on your mistakes.
                </Text>
              </View>
            </View>

            {/* Memory Tricks Card */}
            <View
              style={{
                backgroundColor: isDark
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(255,255,255,0.72)",
                borderColor: c.border,
                borderWidth: 1,
              }}
              className="rounded-[22px] p-5 flex-row items-center mb-4"
            >
              <View
                style={{
                  backgroundColor: isDark
                    ? "rgba(236,72,153,0.15)"
                    : "rgba(236,72,153,0.1)",
                  borderColor: isDark
                    ? "rgba(236,72,153,0.3)"
                    : "rgba(236,72,153,0.3)",
                  borderWidth: 1,
                }}
                className="w-12 h-12 rounded-[16px] items-center justify-center mr-4"
              >
                <Text className="text-xl">🧠</Text>
              </View>
              <View className="flex-1">
                <Text
                  style={{ color: c.text }}
                  className="font-bold text-base mb-1"
                >
                  Memory Tricks
                </Text>
                <Text
                  style={{ color: c.textSub }}
                  className="text-xs leading-relaxed"
                >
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
                    onPress={() =>
                      router.push({
                        pathname: "/login",
                        params: { email: emailText },
                      })
                    }
                    className="bg-[#5f48f4] rounded-2xl py-4 flex-row items-center justify-center shadow-lg"
                  >
                    <Text className="text-white font-extrabold text-base tracking-wide">
                      Continue with Email
                    </Text>
                  </TouchableOpacity>
                </View>

                <View className="flex-row items-center justify-center my-4">
                  <View className="flex-1 h-[1px] bg-white/10" />
                  <Text className="text-gray-500 px-4 text-xs font-bold uppercase tracking-wider">
                    OR
                  </Text>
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
                          source={{
                            uri: "https://img.icons8.com/color/48/google-logo.png",
                          }}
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
