import React, { useEffect } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from "react-native-svg";

type SmartQuizCardProps = {
  onCreatePress?: () => void;
};

export default function SmartQuizCard({ onCreatePress }: SmartQuizCardProps) {
  const floating = useSharedValue(0);
  const rotation = useSharedValue(0);

  useEffect(() => {
    floating.value = withRepeat(
      withTiming(-10, { duration: 2500, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
    rotation.value = withRepeat(
      withTiming(360, { duration: 20000, easing: Easing.linear }),
      -1,
      false
    );
  }, [floating, rotation]);

  const floatingStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floating.value }],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <LinearGradient
      colors={["#0B1020", "#111827", "#0A0F1F"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        borderRadius: 28,
        padding: 20,
        overflow: "hidden",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        minHeight: 160,
      }}
    >
      <View
        style={{
          position: "absolute",
          width: 300,
          height: 300,
          backgroundColor: "#4F46E5",
          opacity: 0.15,
          borderRadius: 999,
          right: -80,
          top: -50,
        }}
      />

      <View style={{ flex: 1, paddingRight: 8, zIndex: 1 }}>
        <Text
          style={{
            color: "white",
            fontSize: 24,
            fontWeight: "bold",
            letterSpacing: -0.5,
          }}
        >
          Smart Quiz
        </Text>

        <Text
          style={{
            color: "#9CA3AF",
            marginTop: 6,
            fontSize: 13,
            lineHeight: 18,
            maxWidth: 200,
          }}
        >
          Generate AI quizzes instantly
        </Text>

        <TouchableOpacity
          activeOpacity={0.88}
          onPress={onCreatePress}
          disabled={!onCreatePress}
        >
          <LinearGradient
            colors={["#3B82F6", "#8B5CF6"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{
              marginTop: 16,
              paddingVertical: 14,
              paddingHorizontal: 20,
              borderRadius: 18,
              alignSelf: "flex-start",
            }}
          >
            <Text
              style={{
                color: "white",
                fontWeight: "600",
                fontSize: 13,
              }}
            >
              Create Smart Quiz
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <View
        style={{
          width: 120,
          height: 120,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <View
          style={{
            position: "absolute",
            width: 100,
            height: 100,
            backgroundColor: "#4F46E5",
            borderRadius: 999,
            opacity: 0.25,
          }}
        />

        <Animated.View
          style={[
            {
              position: "absolute",
              width: 110,
              height: 110,
              borderRadius: 999,
              borderWidth: 2,
              borderColor: "rgba(99,102,241,0.5)",
            },
            ringStyle,
          ]}
        />

        <Animated.View style={floatingStyle}>
          <Svg width={96} height={96} viewBox="0 0 96 96">
            <Defs>
              <SvgGradient id="orbGrad" x1="0" y1="0" x2="96" y2="96">
                <Stop offset="0%" stopColor="#4F46E5" />
                <Stop offset="100%" stopColor="#8B5CF6" />
              </SvgGradient>
            </Defs>
            <Circle cx="48" cy="48" r="40" fill="url(#orbGrad)" />
          </Svg>
        </Animated.View>
      </View>
    </LinearGradient>
  );
}
