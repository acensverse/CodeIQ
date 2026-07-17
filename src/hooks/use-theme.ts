/**
 * Unified theme hook — prefers app `ThemeContext` so the in-app toggle
 * controls theme for `ThemedText` / `ThemedView`. Falls back to system
 * color scheme when context is not present.
 */

import { Colors } from "@/constants/theme";
import { ThemeContext } from "@/context/ThemeContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useContext } from "react";

export function useTheme() {
  // If the ThemeContext provider is mounted we use its colors so the in-app
  // toggle controls all themed components. Otherwise fall back to system.
  try {
    // ThemeContext provides an object with `.c` containing color tokens.
    const ctx = useContext(ThemeContext as any);
    if (ctx && ctx.c) {
      const c = ctx.c as any;
      return {
        text: c.text,
        background: c.bg,
        backgroundElement: c.card,
        backgroundSelected: c.bgAlt,
        textSecondary: c.textSub,
      } as const;
    }
  } catch (e) {
    // ignore and fall back to system scheme below
  }

  const scheme = useColorScheme();
  const theme = scheme === "unspecified" ? "light" : scheme;

  return Colors[theme];
}
