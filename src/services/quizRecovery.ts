import AsyncStorage from "@react-native-async-storage/async-storage";
import { QuizQuestion } from "../constants/mockQuizData";

const CHECKPOINT_KEY = "quiz_checkpoint";
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

export type QuizCheckpoint = {
  version: 1;
  timestamp: number;
  topic: string;
  difficulty: string;
  mode: string;
  goal: number;
  aiSession?: string;
  questionNumber: number;
  questionIndex: number;
  seenIds: string[];
  correctCount: number;
  incorrectCount: number;
  skippedCount: number;
  skipsRemaining: number;
  timer: number;
  currentQuestion: QuizQuestion | null;
  selectedOptionId: string | null;
  isSubmitted: boolean;
  showInsights: boolean;
  weakPoint?: string;
  preloadedQuestions: QuizQuestion[] | null;
};

export const saveQuizCheckpoint = async (state: QuizCheckpoint): Promise<void> => {
  try {
    await AsyncStorage.setItem(CHECKPOINT_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn("Failed to save quiz checkpoint:", e);
  }
};

export const loadQuizCheckpoint = async (): Promise<QuizCheckpoint | null> => {
  try {
    const raw = await AsyncStorage.getItem(CHECKPOINT_KEY);
    if (!raw) return null;
    const state: QuizCheckpoint = JSON.parse(raw);
    if (state.version !== 1) return null;
    if (Date.now() - state.timestamp > MAX_AGE_MS) {
      await clearQuizCheckpoint();
      return null;
    }
    return state;
  } catch {
    return null;
  }
};

export const clearQuizCheckpoint = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(CHECKPOINT_KEY);
  } catch {
    // silent
  }
};

export const matchesCurrentParams = (
  checkpoint: QuizCheckpoint,
  params: { topic?: string; difficulty?: string; mode?: string; goal?: string; aiSession?: string },
): boolean => {
  return (
    checkpoint.topic === (params.topic ?? "") &&
    checkpoint.difficulty === (params.difficulty ?? "") &&
    checkpoint.mode === (params.mode ?? "practice") &&
    checkpoint.goal === Math.max(1, Number(params.goal) || 50) &&
    checkpoint.aiSession === (params.aiSession ?? undefined)
  );
};
