import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { LinearGradient } from "expo-linear-gradient";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Modal, Pressable, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";

const QUESTION_OPTIONS = [5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
const DIFFICULTY_OPTIONS = ["Easy", "Medium", "Hard", "Mixed", "Pro"];

const BL = [["Python", 40], ["JavaScript", 30], ["DSA", 20], ["System Design", 10]] as const;

function PickerModal({ visible, title, options, selected, onSelect, onClose, c, isDark }: any) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable onPress={onClose} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", paddingHorizontal: 24 }}>
        <Pressable style={{ borderRadius: 16, borderWidth: 1, borderColor: c.border, backgroundColor: isDark ? c.bgAlt : "#fff", padding: 14 }}>
          <Text style={{ color: c.text, fontWeight: "800", fontSize: 16, marginBottom: 8 }}>{title}</Text>
          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 280 }}>
            {options.map((opt: any) => (
              <TouchableOpacity key={String(opt)} onPress={() => { onSelect(opt); onClose(); }} style={{ paddingVertical: 11, flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={{ color: selected === opt ? c.accent : c.text, fontWeight: "700" }}>{opt}</Text>
                {selected === opt ? <MaterialCommunityIcons name="check-circle" size={18} color={c.accent} /> : null}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export default function AiMixScreen() {
  const { c, isDark } = useTheme();
  const [questionCount, setQuestionCount] = useState(50);
  const [difficulty, setDifficulty] = useState("Mixed");
  const [showQ, setShowQ] = useState(false);
  const [showD, setShowD] = useState(false);
  const cardBg = isDark ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.95)";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={["top"]}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style={c.statusBar} />

      <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 18 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 18 }}>
          <View style={{ alignSelf: "center", marginTop: 12, width: 56, height: 56, borderRadius: 14, backgroundColor: c.accentBg, borderWidth: 1, borderColor: c.accentBorder, alignItems: "center", justifyContent: "center" }}>
            <MaterialCommunityIcons name="creation-outline" size={24} color={c.accent} />
          </View>

          <Text style={{ color: c.text, fontSize: 22, fontWeight: "800", textAlign: "center", marginTop: 14 }}>
            AI will mix questions across topics
          </Text>
          <Text style={{ color: c.textSub, fontSize: 13, textAlign: "center", lineHeight: 19, marginTop: 5 }}>
            Get a well-balanced quiz with questions{"\n"}from multiple topics and levels.
          </Text>

          <View style={{ marginTop: 14, borderRadius: 14, borderWidth: 1, borderColor: c.border, backgroundColor: cardBg, padding: 12 }}>
            <Text style={{ color: c.textSub, marginBottom: 10, fontWeight: "600" }}>Customize Blend</Text>
            {BL.map(([n, v]) => <View key={n} style={{ marginBottom: 9 }}><View style={{ flexDirection: "row", justifyContent: "space-between" }}><Text style={{ color: c.text, fontWeight: "700" }}>{n}</Text><Text style={{ color: c.accent, fontWeight: "700" }}>{v}%</Text></View><View style={{ height: 4, borderRadius: 999, backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)", marginTop: 4 }}><View style={{ height: 4, borderRadius: 999, width: `${v}%`, backgroundColor: c.accent }} /></View></View>)}
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
              {[].map((t) => (
                <View key={t} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, backgroundColor: isDark ? "rgba(30,41,59,0.75)" : "rgba(45,26,6,0.08)" }}>
                  <Text style={{ color: c.text, fontSize: 12, fontWeight: "700" }}>{t}</Text>
                </View>
              ))}
            </View>
          </View>

          <Text style={{ color: c.text, fontWeight: "700", marginTop: 14, marginBottom: 8, fontSize: 16 }}>Question Settings</Text>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1, borderRadius: 14, borderWidth: 1, borderColor: c.border, backgroundColor: cardBg, padding: 12 }}>
              <Text style={{ color: c.textSub, fontSize: 12 }}>Difficulty</Text>
              <TouchableOpacity onPress={() => setShowD(true)} style={{ marginTop: 6, flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={{ color: c.text, fontSize: 18, fontWeight: "700" }}>{difficulty}</Text>
                <MaterialCommunityIcons name="chevron-down" size={20} color={c.textMuted} />
              </TouchableOpacity>
            </View>
            <View style={{ flex: 1, borderRadius: 14, borderWidth: 1, borderColor: c.border, backgroundColor: cardBg, padding: 12 }}>
              <Text style={{ color: c.textSub, fontSize: 12 }}>Questions</Text>
              <TouchableOpacity onPress={() => setShowQ(true)} style={{ marginTop: 6, flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={{ color: c.text, fontSize: 18, fontWeight: "700" }}>{questionCount}</Text>
                <MaterialCommunityIcons name="chevron-down" size={20} color={c.textMuted} />
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        <View style={{ paddingTop: 18, paddingBottom: 22 }}>
          <TouchableOpacity>
            <LinearGradient colors={[c.accent, c.accentSoft]} style={{ borderRadius: 14, paddingVertical: 15, alignItems: "center" }}>
              <Text style={{ color: "#fff", fontWeight: "800", fontSize: 19 }}>Generate Quiz ?</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>

      <PickerModal visible={showD} title="Select Difficulty" options={DIFFICULTY_OPTIONS} selected={difficulty} onSelect={setDifficulty} onClose={() => setShowD(false)} c={c} isDark={isDark} />
      <PickerModal visible={showQ} title="Select Questions" options={QUESTION_OPTIONS} selected={questionCount} onSelect={setQuestionCount} onClose={() => setShowQ(false)} c={c} isDark={isDark} />
    </SafeAreaView>
  );
}



