import React, { createContext, useContext, useState } from "react";
import { LayoutAnimation, Platform, UIManager } from "react-native";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type Theme = "dark" | "light";

export const dark = {
  bg: "#06060c",
  bgAlt: "#080710",
  statusBar: "light" as const,
  blurTint: "dark" as const,
  text: "#ffffff",
  textSub: "#94a3b8",
  textMuted: "#64748b",
  accent: "#3b82f6",
  accentSoft: "#60a5fa",
  accentBg: "rgba(59,130,246,0.15)",
  accentBorder: "rgba(59,130,246,0.30)",
  card: "rgba(255,255,255,0.05)",
  border: "rgba(255,255,255,0.10)",
  progressBg: "rgba(0,0,0,0.40)",
  topicActive: "#1e1b4b",
  topicActiveBorder: "rgba(99,102,241,0.5)",
  topicIconActive: "#5f48f4",
  quizBtn: "#5f48f4",
  quizBtnBorder: "rgba(99,102,241,0.3)",
  quizBtnBg: "#121422",
};

export const light = {
  bg: "#fdf6ec",
  bgAlt: "#fef3e2",
  statusBar: "dark" as const,
  blurTint: "light" as const,
  text: "#2d1a06",
  textSub: "#7c5430",
  textMuted: "#b07d50",
  accent: "#e07b20",
  accentSoft: "#f59e0b",
  accentBg: "rgba(224,123,32,0.15)",
  accentBorder: "rgba(224,123,32,0.30)",
  card: "rgba(200,120,40,0.08)",
  border: "rgba(200,120,40,0.20)",
  progressBg: "rgba(200,120,40,0.15)",
  topicActive: "#fff3e0",
  topicActiveBorder: "rgba(224,123,32,0.5)",
  topicIconActive: "#e07b20",
  quizBtn: "#e07b20",
  quizBtnBorder: "rgba(224,123,32,0.3)",
  quizBtnBg: "#fff3e0",
};

interface ThemeCtx {
  isDark: boolean;
  toggleTheme: () => void;
  c: typeof dark;
}

export const ThemeContext = createContext<ThemeCtx>({
  isDark: false,
  toggleTheme: () => {},
  c: light,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false);
  const toggleTheme = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsDark((p) => !p);
  };
  return (
    <ThemeContext.Provider
      value={{ isDark, toggleTheme, c: isDark ? dark : light }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
