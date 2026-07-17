import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { ActivityIndicator, Modal, Pressable, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";
import { generateQuestionsFromText } from "../services/aiService";
import { setCachedQuestions } from "../services/questionCache";

const QUESTION_OPTIONS = [5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

function PM({ visible, title, options, selected, onSelect, onClose, c, isDark }: any) {
  return <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}><Pressable onPress={onClose} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", paddingHorizontal: 24 }}><Pressable style={{ borderRadius: 16, borderWidth: 1, borderColor: c.border, backgroundColor: isDark ? c.bgAlt : "#fff", padding: 14 }}><Text style={{ color: c.text, fontWeight: "800", fontSize: 16, marginBottom: 8 }}>{title}</Text><ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 280 }}>{options.map((o: any) => <TouchableOpacity key={String(o)} onPress={() => { onSelect(o); onClose(); }} style={{ paddingVertical: 11, flexDirection: "row", justifyContent: "space-between" }}><Text style={{ color: selected === o ? c.accent : c.text, fontWeight: "700" }}>{o}</Text>{selected === o ? <MaterialCommunityIcons name="check-circle" size={18} color={c.accent} /> : null}</TouchableOpacity>)}</ScrollView></Pressable></Pressable></Modal>;
}

export default function AiUploadNotesScreen() {
  const { c, isDark } = useTheme();
  const [questionCount, setQuestionCount] = useState(50);
  const [showQ, setShowQ] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: string; uri: string } | null>(null);
  const cardBg = isDark ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.95)";

  const handlePickFile = async () => {
    try {
      const DocumentPicker = require("expo-document-picker");
      const result = await DocumentPicker.getDocumentAsync({ type: "*/*", copyToCacheDirectory: true });
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        const sizeStr = asset.size ? (asset.size / 1024 / 1024).toFixed(1) + " MB" : "Unknown";
        setUploadedFile({ name: asset.name, size: sizeStr, uri: asset.uri });
      }
    } catch (e) {
      console.error("File pick error:", e);
    }
  };

  const handleGenerate = async () => {
    if (generating || !uploadedFile) return;
    setGenerating(true);
    setProgress(0);
    setErrorMsg("");

    try {
      const response = await fetch(uploadedFile.uri);
      const content = await response.text();

      const questions = await generateQuestionsFromText(content, questionCount, setProgress);

      if (questions.length === 0) {
        console.error("No questions generated");
        setGenerating(false);
        return;
      }

      setCachedQuestions(questions, { topicSlug: "upload-notes" });
      router.push(`/quiz?topic=upload-notes&difficulty=Medium&mode=practice&goal=${questions.length}&aiSession=true`);
    } catch (e: any) {
      if (e?.message === "NOT_CS_CONTENT") {
        setErrorMsg("This content doesn't appear to be about computer science. Please upload CS-related notes (programming, data structures, algorithms, etc.).");
      } else {
        setErrorMsg("Generation failed. Please try again.");
      }
      console.error("Generation failed:", e);
    }

    setGenerating(false);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={["top"]}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style={c.statusBar} />
      <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 18 }}>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}>
          <View style={{ alignSelf: "center", marginTop: 12, width: 56, height: 56, borderRadius: 14, backgroundColor: c.accentBg, borderWidth: 1, borderColor: c.accentBorder, alignItems: "center", justifyContent: "center" }}>
            <MaterialCommunityIcons name="cloud-upload-outline" size={24} color={c.accent} />
          </View>
          <Text style={{ color: c.text, fontSize: 22, fontWeight: "800", textAlign: "center", marginTop: 14 }}>Upload your notes or files</Text>
          <Text style={{ color: c.textSub, fontSize: 13, textAlign: "center", lineHeight: 19, marginTop: 5 }}>AI will analyze and create a quiz{"\n"}from your content.</Text>

          <TouchableOpacity onPress={handlePickFile} style={{ marginTop: 14, borderRadius: 14, borderWidth: 1, borderColor: uploadedFile ? c.accent : c.border, backgroundColor: cardBg, padding: 16, borderStyle: "dashed", alignItems: "center" }}>
            <MaterialCommunityIcons name={uploadedFile ? "file-document-outline" : "upload-outline"} size={28} color={uploadedFile ? c.accent : c.textSub} />
            {uploadedFile ? (
              <View style={{ alignItems: "center", marginTop: 8 }}>
                <Text style={{ color: c.text, fontWeight: "700", fontSize: 14 }}>{uploadedFile.name}</Text>
                <Text style={{ color: c.textSub, fontSize: 12, marginTop: 2 }}>{uploadedFile.size}</Text>
                <TouchableOpacity onPress={() => setUploadedFile(null)} style={{ marginTop: 8, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8, backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" }}>
                  <Text style={{ color: c.textSub, fontSize: 12, fontWeight: "600" }}>Remove</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={{ alignItems: "center", marginTop: 8 }}>
                <Text style={{ color: c.textSub, fontWeight: "600" }}>Choose a file</Text>
                <Text style={{ color: c.textSub, fontSize: 11, marginTop: 3 }}>PDF, DOCX, TXT (text will be extracted)</Text>
              </View>
            )}
          </TouchableOpacity>

          {generating && (
            <View style={{ marginTop: 16, borderRadius: 14, borderWidth: 1, borderColor: c.border, backgroundColor: cardBg, padding: 14 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <ActivityIndicator size="small" color={c.accent} />
                <Text style={{ color: c.text, fontWeight: "700" }}>Generating questions...</Text>
              </View>
              <View style={{ height: 6, borderRadius: 999, backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)" }}>
                <View style={{ height: 6, borderRadius: 999, width: `${(progress / questionCount) * 100}%`, backgroundColor: c.accent }} />
              </View>
              <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 6 }}>{progress} / {questionCount} questions</Text>
            </View>
          )}

          {errorMsg ? (
            <View style={{ marginTop: 12, borderRadius: 12, borderWidth: 1, borderColor: "#ef4444", backgroundColor: isDark ? "rgba(239,68,68,0.1)" : "rgba(239,68,68,0.06)", padding: 12, flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
              <MaterialCommunityIcons name="alert-circle-outline" size={18} color="#ef4444" style={{ marginTop: 1 }} />
              <Text style={{ color: "#ef4444", fontSize: 13, fontWeight: "600", flex: 1 }}>{errorMsg}</Text>
            </View>
          ) : null}
        </ScrollView>

        <View style={{ flexDirection: "row", gap: 10, paddingTop: 18, paddingBottom: 22 }}>
          <TouchableOpacity disabled={generating || !uploadedFile} onPress={handleGenerate} style={{ flex: 1 }}>
            <LinearGradient colors={["#2ea8ff", "#8b5cf6", "#ec4899"]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={{ borderRadius: 14, paddingVertical: 15, alignItems: "center", opacity: generating || !uploadedFile ? 0.6 : 1 }}>
              <Text style={{ color: "#fff", fontWeight: "800", fontSize: 19 }}>
                {generating ? "Generating..." : "Generate Quiz"}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowQ(true)} style={{ width: 70, borderRadius: 14, borderWidth: 1, borderColor: c.border, backgroundColor: cardBg, alignItems: "center", justifyContent: "center" }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
              <Text style={{ color: c.text, fontSize: 20, fontWeight: "800" }}>{questionCount}</Text>
              <MaterialCommunityIcons name="chevron-down" size={16} color={c.textMuted} />
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <PM visible={showQ} title="Select Questions" options={QUESTION_OPTIONS} selected={questionCount} onSelect={setQuestionCount} onClose={() => setShowQ(false)} c={c} isDark={isDark} />
    </SafeAreaView>
  );
}
