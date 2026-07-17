import { useAuth, useUser } from "@clerk/clerk-expo";
import Feather from "@expo/vector-icons/Feather";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { BlurView } from "expo-blur";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useMemo, useState } from "react";
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../context/ThemeContext";
import { getUserStats, UserStats } from "../../services/statsService";

const XP_PER_QUESTION = 20;
const XP_PER_LEVEL = 200;

const PLAN_GRADIENT = ["#6d4ef0", "#9b7cff", "#b49aff"] as const;
const PLAN_CTA_BG = "rgba(45, 28, 110, 0.55)";

type MenuItem = {
  key: string;
  title: string;
  subtitle: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  iconColor: string;
  iconBg: string;
  danger?: boolean;
  onPress: () => void;
};

function PlanLockGraphic() {
  return (
    <View style={{ width: 56, height: 56, alignItems: "center", justifyContent: "center" }}>
      <View
        style={{
          position: "absolute",
          width: 50,
          height: 50,
          borderRadius: 25,
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.25)",
        }}
      />
      <View
        style={{
          position: "absolute",
          width: 38,
          height: 38,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.18)",
          transform: [{ rotate: "18deg" }],
        }}
      />
      <View
        style={{
          width: 34,
          height: 34,
          borderRadius: 11,
          backgroundColor: "rgba(255,255,255,0.22)",
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.35)",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Feather name="lock" size={15} color="#fff" />
      </View>
    </View>
  );
}

function StatCell({
  icon,
  iconColor,
  iconBg,
  value,
  label,
  textColor,
  subColor,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  iconColor: string;
  iconBg: string;
  value: string;
  label: string;
  textColor: string;
  subColor: string;
}) {
  return (
    <View style={{ flex: 1, alignItems: "center", paddingHorizontal: 3 }}>
      <View
        style={{
          width: 34,
          height: 34,
          borderRadius: 11,
          backgroundColor: iconBg,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 6,
        }}
      >
        <MaterialCommunityIcons name={icon} size={17} color={iconColor} />
      </View>
      <Text style={{ color: textColor, fontSize: 17, fontWeight: "800", marginBottom: 2 }}>
        {value}
      </Text>
      <Text
        style={{
          color: subColor,
          fontSize: 9,
          textAlign: "center",
          lineHeight: 12,
          fontWeight: "500",
        }}
      >
        {label}
      </Text>
    </View>
  );
}

function MenuCard({
  item,
  cardBg,
  borderColor,
  titleColor,
  subColor,
  isDark,
}: {
  item: MenuItem;
  cardBg: string;
  borderColor: string;
  titleColor: string;
  subColor: string;
  isDark: boolean;
}) {
  const titleStyle = item.danger ? "#ef4444" : titleColor;
  const subStyle = item.danger ? "rgba(239,68,68,0.75)" : subColor;

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={item.onPress}>
      <BlurView
        intensity={70}
        tint={isDark ? "dark" : "light"}
        style={{
          borderRadius: 20,
          borderWidth: 1,
          borderColor,
          backgroundColor: cardBg,
          overflow: "hidden",
          marginBottom: 10,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", padding: 16 }}>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 13,
              backgroundColor: item.iconBg,
              alignItems: "center",
              justifyContent: "center",
              marginRight: 13,
            }}
          >
            <MaterialCommunityIcons name={item.icon} size={20} color={item.iconColor} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: titleStyle, fontSize: 14, fontWeight: "700", marginBottom: 3 }}>
              {item.title}
            </Text>
            <Text style={{ color: subStyle, fontSize: 12, lineHeight: 15 }}>{item.subtitle}</Text>
          </View>
          <Feather name="chevron-right" size={17} color={subColor} />
        </View>
      </BlurView>
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const { isDark, c } = useTheme();
  const { user } = useUser();
  const { signOut, userId } = useAuth();

  const [stats, setStats] = useState<UserStats | null>(null);

  const loadStats = useCallback(async () => {
    if (!userId) return;
    const s = await getUserStats(userId);
    setStats(s);
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [loadStats])
  );

  const firstName = user?.firstName || "Coder";
  const lastName = user?.lastName || "";
  const displayName = [firstName, lastName].filter(Boolean).join(" ") || "CoderDev";
  const email =
    user?.primaryEmailAddress?.emailAddress ||
    user?.emailAddresses?.[0]?.emailAddress ||
    "your@email.com";

  const avatarUri = useMemo(() => {
    if (user?.imageUrl) return user.imageUrl;
    const seed = encodeURIComponent(user?.id || displayName);
    return `https://api.dicebear.com/9.x/notionists/png?seed=${seed}&backgroundColor=e07b20,f59e0b,fdf6ec`;
  }, [user?.imageUrl, user?.id, displayName]);

  const totalXP = (stats?.totalSolved ?? 0) * XP_PER_QUESTION;
  const level = Math.floor(totalXP / XP_PER_LEVEL) + 1;
  const quizzesSolved = stats?.totalSolved ?? 0;
  const accuracy = quizzesSolved > 0 ? Math.min(99, 72 + Math.floor(quizzesSolved / 10)) : 0;
  const topicsExplored = Object.keys(stats?.topicProgress ?? {}).length;
  const learningHours = Math.max(1, Math.round((stats?.daysActive ?? 0) * 1.5));

  const glassCard = {
    borderColor: c.border,
    backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.82)",
  };

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const menuItems: MenuItem[] = [
    {
      key: "saved",
      title: "Saved Questions",
      subtitle: "View your bookmarked questions.",
      icon: "bookmark-outline",
      iconColor: isDark ? "#fb923c" : "#e07b20",
      iconBg: isDark ? "rgba(251,146,60,0.18)" : "rgba(224,123,32,0.15)",
      onPress: () => router.push("/saved-questions"),
    },
    {
      key: "ai",
      title: "AI Preferences",
      subtitle: "Customize your AI quiz experience.",
      icon: "head-cog-outline",
      iconColor: isDark ? "#a78bfa" : "#7c3aed",
      iconBg: isDark ? "rgba(167,139,250,0.18)" : "rgba(124,58,237,0.12)",
      onPress: () => router.push("/settings"),
    },
    {
      key: "logout",
      title: "Logout",
      subtitle: "Sign out from your account.",
      icon: "logout",
      iconColor: "#ef4444",
      iconBg: isDark ? "rgba(239,68,68,0.15)" : "rgba(220,38,38,0.12)",
      danger: true,
      onPress: handleLogout,
    },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style={c.statusBar} />

      <View
        className="absolute top-[8%] left-[-18%] w-72 h-72 rounded-full blur-[100px]"
        style={{
          backgroundColor: isDark ? "rgba(99,102,241,0.28)" : "rgba(224,123,32,0.22)",
        }}
      />
      <View
        className="absolute bottom-[18%] right-[-12%] w-80 h-80 rounded-full blur-[100px]"
        style={{
          backgroundColor: isDark ? "rgba(59,130,246,0.18)" : "rgba(245,158,11,0.18)",
        }}
      />

      <ScrollView
        scrollEnabled={false}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 82 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={{ flexDirection: "row", alignItems: "flex-start", marginBottom: 16 }}>
          <View style={{ flex: 1, flexDirection: "row", alignItems: "center", paddingRight: 48 }}>
            <View style={{ marginRight: 16 }}>
              <View
                style={{
                  position: "absolute",
                  top: -5,
                  left: -5,
                  right: -5,
                  bottom: -5,
                  borderRadius: 999,
                  backgroundColor: isDark
                    ? "rgba(99,102,241,0.2)"
                    : "rgba(224,123,32,0.18)",
                }}
              />
              <View
                style={{
                  width: 78,
                  height: 78,
                  borderRadius: 39,
                  overflow: "hidden",
                  borderWidth: 2.5,
                  borderColor: isDark ? "rgba(129,140,248,0.5)" : "rgba(224,123,32,0.45)",
                  backgroundColor: c.card,
                }}
              >
                <Image
                  source={{ uri: avatarUri }}
                  style={{ width: "100%", height: "100%" }}
                  contentFit="cover"
                  transition={200}
                />
              </View>
              <TouchableOpacity
                style={{
                  position: "absolute",
                  right: -2,
                  bottom: -2,
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: "#e07b20",
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 2.5,
                  borderColor: c.bg,
                }}
              >
                <Feather name="edit-2" size={12} color="#fff" />
              </TouchableOpacity>
            </View>

            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 7 }}>
                <Text style={{ color: c.text, fontSize: 20, fontWeight: "800" }} numberOfLines={1}>
                  {displayName}
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    backgroundColor: isDark ? "rgba(224,123,32,0.2)" : "rgba(224,123,32,0.15)",
                    borderRadius: 999,
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderWidth: 1,
                    borderColor: isDark ? "rgba(251,146,60,0.35)" : "rgba(224,123,32,0.35)",
                  }}
                >
                  <MaterialCommunityIcons
                    name="star-circle"
                    size={11}
                    color={isDark ? "#fb923c" : "#e07b20"}
                  />
                  <Text
                    style={{
                      color: isDark ? "#fb923c" : "#c2410c",
                      fontSize: 11,
                      fontWeight: "800",
                      marginLeft: 4,
                    }}
                  >
                    Lv.{level}
                  </Text>
                </View>
              </View>
              <Text style={{ color: c.textSub, fontSize: 13, marginTop: 4, fontWeight: "500" }}>
                AI Coding Explorer
              </Text>
              <Text
                style={{ color: c.textMuted, fontSize: 12, marginTop: 2 }}
                numberOfLines={1}
              >
                {email}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => router.push("/settings")}
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              width: 42,
              height: 42,
              borderRadius: 13,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: glassCard.backgroundColor,
              borderWidth: 1,
              borderColor: c.border,
            }}
          >
            <Feather name="settings" size={19} color={c.text} />
          </TouchableOpacity>
        </View>

        {/* Subscription / Plan Card */}
        <LinearGradient
          colors={[...PLAN_GRADIENT]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            borderRadius: 24,
            padding: 16,
            marginBottom: 16,
            overflow: "hidden",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 11,
                  backgroundColor: "rgba(255,255,255,0.2)",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 12,
                }}
              >
                <MaterialCommunityIcons name="crown" size={20} color="#fcd34d" />
              </View>
              <View>
                <Text style={{ color: "rgba(255,255,255,0.75)", fontSize: 11, fontWeight: "600" }}>
                  Your Plan
                </Text>
                <Text style={{ color: "#fff", fontSize: 20, fontWeight: "800" }}>Free Plan</Text>
              </View>
            </View>
            <PlanLockGraphic />
          </View>

          <View
            style={{
              backgroundColor: "rgba(255,255,255,0.95)",
              borderRadius: 16,
              paddingVertical: 12,
              paddingHorizontal: 8,
              flexDirection: "row",
              marginBottom: 12,
            }}
          >
            {[
              { icon: "help-circle-outline" as const, label: "Quizzes", value: "5 / day" },
              { icon: "message-text-outline" as const, label: "AI Help", value: "5 / day" },
              { icon: "file-document-outline" as const, label: "Questions", value: "10 / day" },
            ].map((limit, i) => (
              <View
                key={limit.label}
                style={{
                  flex: 1,
                  alignItems: "center",
                  borderRightWidth: i < 2 ? 1 : 0,
                  borderRightColor: "rgba(0,0,0,0.06)",
                }}
              >
                <MaterialCommunityIcons
                  name={limit.icon}
                  size={16}
                  color="#6d4ef0"
                  style={{ marginBottom: 5 }}
                />
                <Text style={{ color: "#1e1b4b", fontSize: 11, fontWeight: "700", marginBottom: 2 }}>
                  {limit.value}
                </Text>
                <Text style={{ color: "#64748b", fontSize: 9, textAlign: "center" }}>
                  {limit.label}
                </Text>
              </View>
            ))}
          </View>

          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => router.push("/settings")}
            style={{
              backgroundColor: PLAN_CTA_BG,
              borderRadius: 15,
              paddingVertical: 12,
              paddingHorizontal: 14,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <MaterialCommunityIcons name="auto-fix" size={18} color="#fcd34d" />
            <View style={{ flex: 1, marginLeft: 10, marginRight: 8 }}>
              <Text style={{ color: "#fff", fontSize: 13, fontWeight: "800" }}>
                Upgrade to Pro
              </Text>
              <Text style={{ color: "rgba(255,255,255,0.75)", fontSize: 11, marginTop: 2 }}>
                Unlock unlimited quizzes & AI help.
              </Text>
            </View>
            <View
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: "rgba(255,255,255,0.2)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Feather name="arrow-right" size={16} color="#fff" />
            </View>
          </TouchableOpacity>
        </LinearGradient>

        {/* Learning Overview */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
            paddingHorizontal: 2,
          }}
        >
          <Text style={{ color: c.text, fontSize: 15, fontWeight: "800" }}>
            Learning Overview
          </Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)/stats")}>
            <Text style={{ color: c.accent, fontSize: 13, fontWeight: "700" }}>View All</Text>
          </TouchableOpacity>
        </View>

        <BlurView
          intensity={70}
          tint={isDark ? "dark" : "light"}
          style={{
            borderRadius: 22,
            borderWidth: 1,
            paddingVertical: 14,
            paddingHorizontal: 6,
            marginBottom: 16,
            overflow: "hidden",
            ...glassCard,
          }}
        >
          <View style={{ flexDirection: "row" }}>
            <StatCell
              icon="chart-line"
              iconColor={isDark ? "#fb923c" : "#e07b20"}
              iconBg={isDark ? "rgba(251,146,60,0.15)" : "rgba(224,123,32,0.12)"}
              value={String(quizzesSolved)}
              label={"Quizzes\nSolved"}
              textColor={c.text}
              subColor={c.textSub}
            />
            <StatCell
              icon="target"
              iconColor="#22c55e"
              iconBg="rgba(34,197,94,0.15)"
              value={`${accuracy}%`}
              label="Accuracy"
              textColor={c.text}
              subColor={c.textSub}
            />
            <StatCell
              icon="book-open-page-variant"
              iconColor={isDark ? "#60a5fa" : "#2563eb"}
              iconBg={isDark ? "rgba(96,165,250,0.15)" : "rgba(37,99,235,0.12)"}
              value={String(topicsExplored)}
              label={"Topics\nExplored"}
              textColor={c.text}
              subColor={c.textSub}
            />
            <StatCell
              icon="fire"
              iconColor={isDark ? "#a78bfa" : "#7c3aed"}
              iconBg={isDark ? "rgba(167,139,250,0.15)" : "rgba(124,58,237,0.12)"}
              value={`${learningHours}h`}
              label={"Learning\nTime"}
              textColor={c.text}
              subColor={c.textSub}
            />
          </View>
        </BlurView>

        {/* Menu */}
        {menuItems.map((item) => (
          <MenuCard
            key={item.key}
            item={item}
            isDark={isDark}
            cardBg={glassCard.backgroundColor}
            borderColor={c.border}
            titleColor={c.text}
            subColor={c.textMuted}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
