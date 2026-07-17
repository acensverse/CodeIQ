import { isLoaded } from "expo-font";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  ActivityIndicator,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";

export default function LoginScreen() {
  const { isDark, c } = useTheme();
  const params = useLocalSearchParams<{ email?: string }>();

  const [emailAddress, setEmailAddress] = useState(params.email || "");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSignInPress = async () => {
    if (!isLoaded) return;
    setLoading(true);
    setError("");

    try {
      const completeSignIn = await signIn.create({
        identifier: emailAddress,
        password,
      });

      if (completeSignIn.status === "complete") {
        await setActive({ session: completeSignIn.createdSessionId });
      } else {
        // Needs further verification
        console.log(completeSignIn);
        setError("Additional verification required.");
      }
    } catch (err: any) {
      setError(err.errors?.[0]?.message || "Failed to sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <View className="flex-1 px-8 pt-10">
        <StatusBar style={c.statusBar} />
        <TouchableOpacity onPress={() => router.back()} className="mb-8">
          <Text
            style={{ color: c.textSub, fontWeight: "700", letterSpacing: 0.5 }}
          >
            ← BACK
          </Text>
        </TouchableOpacity>

        <Animated.View
          entering={FadeInDown.duration(600).springify()}
          className="mb-10"
        >
          <Text
            style={{ color: c.text }}
            className="text-3xl font-extrabold tracking-tight mb-2"
          >
            Welcome Back
          </Text>
          <Text
            style={{ color: c.textSub }}
            className="text-sm leading-relaxed"
          >
            Sign in with your email to continue your coding journey.
          </Text>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.duration(600).delay(100).springify()}
          className="gap-y-4"
        >
          <View>
            <Text
              style={{
                color: c.textSub,
                fontWeight: "700",
                fontSize: 12,
                letterSpacing: 1.2,
                marginBottom: 8,
                marginLeft: 4,
              }}
            >
              Email Address
            </Text>
            <TextInput
              autoCapitalize="none"
              value={emailAddress}
              placeholder="you@example.com"
              placeholderTextColor={c.textMuted}
              onChangeText={setEmailAddress}
              style={{
                backgroundColor: isDark
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(255,255,255,0.72)",
                borderColor: c.border,
                borderWidth: 1,
                borderRadius: 16,
                padding: 16,
                color: c.text,
                fontWeight: "500",
              }}
            />
          </View>

          <View>
            <Text
              style={{
                color: c.textSub,
                fontWeight: "700",
                fontSize: 12,
                letterSpacing: 1.2,
                marginBottom: 8,
                marginLeft: 4,
              }}
            >
              Password
            </Text>
            <TextInput
              value={password}
              placeholder="Enter your password"
              placeholderTextColor={c.textMuted}
              secureTextEntry
              onChangeText={setPassword}
              style={{
                backgroundColor: isDark
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(255,255,255,0.72)",
                borderColor: c.border,
                borderWidth: 1,
                borderRadius: 16,
                padding: 16,
                color: c.text,
                fontWeight: "500",
              }}
            />
          </View>

          {error ? (
            <Text
              style={{
                color: isDark ? "#fb7185" : "#dc2626",
                fontSize: 14,
                fontWeight: "500",
                marginTop: 4,
                marginLeft: 4,
              }}
            >
              {error}
            </Text>
          ) : null}

          <TouchableOpacity
            onPress={onSignInPress}
            disabled={loading}
            style={{
              backgroundColor: c.accent,
              borderRadius: 16,
              paddingVertical: 16,
              marginTop: 16,
              shadowColor: c.accent,
              shadowOpacity: 0.3,
              shadowRadius: 12,
            }}
            className="items-center justify-center"
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text
                style={{
                  color: "#ffffff",
                  fontWeight: "700",
                  fontSize: 16,
                  letterSpacing: 0.5,
                }}
              >
                Sign In
              </Text>
            )}
          </TouchableOpacity>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.duration(600).delay(200).springify()}
          className="mt-8 flex-row justify-center"
        >
          <Text style={{ color: c.textSub }}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => router.replace("/register")}>
            <Text style={{ color: c.accent, fontWeight: "700" }}>Sign Up</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}
