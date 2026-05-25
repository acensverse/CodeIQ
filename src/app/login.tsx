import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSignIn } from '@clerk/clerk-expo';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';

export default function LoginScreen() {
  const { signIn, setActive, isLoaded } = useSignIn();
  const params = useLocalSearchParams<{ email?: string }>();

  const [emailAddress, setEmailAddress] = useState(params.email || '');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const onSignInPress = async () => {
    if (!isLoaded) return;
    setLoading(true);
    setError('');
    
    try {
      const completeSignIn = await signIn.create({
        identifier: emailAddress,
        password,
      });
      
      if (completeSignIn.status === 'complete') {
        await setActive({ session: completeSignIn.createdSessionId });
      } else {
        // Needs further verification
        console.log(completeSignIn);
        setError('Additional verification required.');
      }
    } catch (err: any) {
      setError(err.errors?.[0]?.message || 'Failed to sign in.');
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

        <Animated.View entering={FadeInDown.duration(600).springify()} className="mb-10">
          <Text className="text-3xl font-extrabold text-white tracking-tight mb-2">Welcome Back</Text>
          <Text className="text-slate-400 text-sm leading-relaxed">Sign in with your email to continue your coding journey.</Text>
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
              placeholder="Enter your password"
              placeholderTextColor="#475569"
              secureTextEntry
              onChangeText={setPassword}
              className="bg-white/5 border border-white/10 rounded-2xl p-4 text-white font-medium"
            />
          </View>

          {error ? <Text className="text-rose-400 text-sm font-medium mt-1 ml-1">{error}</Text> : null}

          <TouchableOpacity 
            onPress={onSignInPress} 
            disabled={loading}
            className="bg-[#5f48f4] rounded-2xl py-4 items-center justify-center mt-4 shadow-lg shadow-indigo-500/30"
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text className="text-white font-bold text-base tracking-wide">Sign In</Text>}
          </TouchableOpacity>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(600).delay(200).springify()} className="mt-8 flex-row justify-center">
          <Text className="text-gray-400">Don't have an account? </Text>
          <TouchableOpacity onPress={() => router.replace('/register')}>
            <Text className="text-indigo-400 font-bold">Sign Up</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}
