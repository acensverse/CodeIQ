import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSignUp } from '@clerk/clerk-expo';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';

export default function RegisterScreen() {
  const { isLoaded, signUp, setActive } = useSignUp();

  const [emailAddress, setEmailAddress] = useState('');
  const [password, setPassword] = useState('');
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const onSignUpPress = async () => {
    if (!isLoaded) return;
    setLoading(true);
    setError('');

    try {
      await signUp.create({
        emailAddress,
        password,
      });

      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      setPendingVerification(true);
    } catch (err: any) {
      setError(err.errors?.[0]?.message || 'Failed to sign up.');
    } finally {
      setLoading(false);
    }
  };

  const onPressVerify = async () => {
    if (!isLoaded) return;
    setLoading(true);
    setError('');

    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code,
      });

      if (completeSignUp.status === 'complete') {
        await setActive({ session: completeSignUp.createdSessionId });
        router.replace('/topic');
      } else {
        setError('Verification incomplete.');
      }
    } catch (err: any) {
      setError(err.errors?.[0]?.message || 'Failed to verify email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#080710' }}>
      <View className="flex-1 px-8 pt-10">
        <TouchableOpacity onPress={() => router.back()} className="mb-8">
          <Text className="text-gray-400 font-bold tracking-wider">← BACK</Text>
        </TouchableOpacity>

        {!pendingVerification ? (
          <>
            <Animated.View entering={FadeInDown.duration(600).springify()} className="mb-10">
              <Text className="text-3xl font-extrabold text-white tracking-tight mb-2">Create Account</Text>
              <Text className="text-slate-400 text-sm leading-relaxed">Join us and start generating custom AI coding quizzes.</Text>
            </Animated.View>

            <Animated.View entering={FadeInDown.duration(600).delay(100).springify()} className="gap-y-4">
              <View>
                <Text className="text-gray-400 font-bold text-xs uppercase tracking-widest mb-2 ml-1">Email Address</Text>
                <TextInput
                  autoCapitalize="none"
                  value={emailAddress}
                  placeholder="you@example.com"
                  placeholderTextColor="#475569"
                  onChangeText={setEmailAddress}
                  className="bg-white/5 border border-white/10 rounded-2xl p-4 text-white font-medium"
                />
              </View>

              <View>
                <Text className="text-gray-400 font-bold text-xs uppercase tracking-widest mb-2 ml-1">Password</Text>
                <TextInput
                  value={password}
                  placeholder="Create a strong password"
                  placeholderTextColor="#475569"
                  secureTextEntry
                  onChangeText={setPassword}
                  className="bg-white/5 border border-white/10 rounded-2xl p-4 text-white font-medium"
                />
              </View>

              {error ? <Text className="text-rose-400 text-sm font-medium mt-1 ml-1">{error}</Text> : null}

              <TouchableOpacity 
                onPress={onSignUpPress} 
                disabled={loading}
                className="bg-[#5f48f4] rounded-2xl py-4 items-center justify-center mt-4 shadow-lg shadow-indigo-500/30"
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text className="text-white font-bold text-base tracking-wide">Continue</Text>}
              </TouchableOpacity>
            </Animated.View>

            <Animated.View entering={FadeInDown.duration(600).delay(200).springify()} className="mt-8 flex-row justify-center">
              <Text className="text-gray-400">Already have an account? </Text>
              <TouchableOpacity onPress={() => router.replace('/login')}>
                <Text className="text-indigo-400 font-bold">Sign In</Text>
              </TouchableOpacity>
            </Animated.View>
          </>
        ) : (
          <Animated.View entering={FadeInDown.duration(600).springify()}>
            <Text className="text-3xl font-extrabold text-white tracking-tight mb-2">Verify Email</Text>
            <Text className="text-slate-400 text-sm leading-relaxed mb-8">We sent a verification code to {emailAddress}. Enter it below.</Text>
            
            <View className="gap-y-4">
              <View>
                <Text className="text-gray-400 font-bold text-xs uppercase tracking-widest mb-2 ml-1">Verification Code</Text>
                <TextInput
                  value={code}
                  placeholder="123456"
                  placeholderTextColor="#475569"
                  keyboardType="number-pad"
                  onChangeText={setCode}
                  className="bg-white/5 border border-white/10 rounded-2xl p-4 text-white font-medium text-center tracking-[8px] text-xl"
                />
              </View>

              {error ? <Text className="text-rose-400 text-sm font-medium mt-1 ml-1">{error}</Text> : null}

              <TouchableOpacity 
                onPress={onPressVerify} 
                disabled={loading}
                className="bg-[#5f48f4] rounded-2xl py-4 items-center justify-center mt-4 shadow-lg shadow-indigo-500/30"
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text className="text-white font-bold text-base tracking-wide">Verify Account</Text>}
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}
      </View>
    </SafeAreaView>
  );
}
