import { useUser } from "@clerk/clerk-expo";
import Ionicons from "@expo/vector-icons/Ionicons";
import { BlurView } from "expo-blur";
import { Tabs } from "expo-router";
import { useEffect } from "react";
import { Dimensions, Image, Text, TouchableOpacity, View } from "react-native";
import {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useTheme } from "../../context/ThemeContext";

const { width } = Dimensions.get("window");
const TAB_WIDTH = width / 4; // 4 tabs

function CustomTabBar({ state, descriptors, navigation }: any) {
  const { user } = useUser();
  const { colors, isDark } = useTheme();
  const translateX = useSharedValue(0);

  useEffect(() => {
    translateX.value = withSpring(state.index * TAB_WIDTH, {
      damping: 20,
      stiffness: 250,
    });
  }, [state.index]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  return (
    <BlurView
      intensity={80}
      tint={isDark ? "dark" : "light"}
      style={{
        position: "absolute",
        bottom: 0,
        width: "100%",
        height: 75,
        borderTopWidth: 1,
        borderTopColor: isDark
          ? "rgba(255,255,255,0.10)"
          : "rgba(200,120,40,0.18)",
        flexDirection: "row",
        alignItems: "center",
        paddingBottom: 8,
        overflow: "hidden",
        backgroundColor: isDark ? "transparent" : "rgba(253,246,236,0.85)",
      }}
    >
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        // Determine Icon
        let IconComponent;
        const activeColor = isDark ? "#3b82f6" : "#e07b20";
        const inactiveColor = isDark ? "#64748b" : "#b07d50";
        if (route.name === "dashboard") {
          IconComponent = (
            <Ionicons
              name={isFocused ? "home" : "home-outline"}
              size={26}
              color={isFocused ? activeColor : inactiveColor}
            />
          );
        } else if (route.name === "topic") {
          IconComponent = (
            <Ionicons
              name={isFocused ? "book" : "book-outline"}
              size={26}
              color={isFocused ? activeColor : inactiveColor}
            />
          );
        } else if (route.name === "stats") {
          IconComponent = (
            <Ionicons
              name={isFocused ? "stats-chart" : "stats-chart-outline"}
              size={26}
              color={isFocused ? activeColor : inactiveColor}
            />
          );
        } else if (route.name === "profile") {
          IconComponent = user?.imageUrl ? (
            <View
              style={{
                width: 26,
                height: 26,
                borderRadius: 13,
                overflow: "hidden",
                borderWidth: 1.5,
                borderColor: isFocused ? activeColor : inactiveColor,
              }}
            >
              <Image
                source={{ uri: user.imageUrl }}
                style={{ width: "100%", height: "100%" }}
              />
            </View>
          ) : (
            <Ionicons
              name={isFocused ? "person" : "person-outline"}
              size={26}
              color={isFocused ? activeColor : inactiveColor}
            />
          );
        }

        const label =
          route.name === "dashboard"
            ? "Home"
            : route.name === "topic"
              ? "Quiz"
              : route.name === "stats"
                ? "Stats"
                : "Profile";

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              paddingTop: 8,
            }}
            activeOpacity={0.8}
          >
            {IconComponent}
            <Text
              style={{
                fontSize: 10,
                marginTop: 3,
                color: isFocused
                  ? isDark
                    ? "#60a5fa"
                    : "#e07b20"
                  : isDark
                    ? "#64748b"
                    : "#b07d50",
                fontWeight: isFocused ? "700" : "500",
              }}
            >
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </BlurView>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="dashboard" />
      <Tabs.Screen name="topic" />
      <Tabs.Screen name="stats" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
