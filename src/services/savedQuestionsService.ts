import { supabase } from "./supabase";
import { QuizQuestion } from "../constants/mockQuizData";

type SaveScope = {
  topic?: string | null;
  difficulty?: string | null;
  subtopic?: string | null;
};

export const buildSavedQuestionKey = (questionId: string, scope?: SaveScope): string => {
  const t = (scope?.topic ?? "").trim() || "unknown-topic";
  const d = (scope?.difficulty ?? "").trim() || "unknown-difficulty";
  const s = (scope?.subtopic ?? "").trim() || "";
  return s ? `${t}|${d}|${s}|${questionId}` : `${t}|${d}|${questionId}`;
};

export const saveQuestion = async (
  userId: string,
  question: QuizQuestion,
  scope?: SaveScope,
): Promise<boolean> => {
  const savedKey = buildSavedQuestionKey(question.id, scope);
  const { error } = await supabase.from("saved_questions").upsert(
    {
      user_id: userId,
      question_id: savedKey,
      // Keep the original question shape, but include the saved key so the UI can unsave accurately.
      question_data: { ...(question as any), __savedKey: savedKey, __scope: { topic: scope?.topic, difficulty: scope?.difficulty, subtopic: scope?.subtopic } },
    },
    { onConflict: "user_id,question_id" },
  );
  if (error) {
    console.error("Error saving question", error);
    return false;
  }
  return true;
};

export const unsaveQuestion = async (
  userId: string,
  questionKeyOrId: string,
  scope?: SaveScope,
): Promise<boolean> => {
  const key = questionKeyOrId.includes("|")
    ? questionKeyOrId
    : buildSavedQuestionKey(questionKeyOrId, scope);
  const { error } = await supabase
    .from("saved_questions")
    .delete()
    .eq("user_id", userId)
    .eq("question_id", key);
  if (error) {
    console.error("Error unsaving question", error);
    return false;
  }
  return true;
};

export const getSavedQuestions = async (userId: string): Promise<QuizQuestion[]> => {
  const { data, error } = await supabase
    .from("saved_questions")
    .select("question_data")
    .eq("user_id", userId)
    .order("saved_at", { ascending: false });

  if (error) {
    console.error("Error fetching saved questions", error);
    return [];
  }

  const seen = new Set<string>();
  return (data ?? []).reduce<QuizQuestion[]>((acc, r: any) => {
    const q = r.question_data as QuizQuestion;
    const key = (q as any)?.__savedKey ?? q.id;
    if (!seen.has(key)) {
      seen.add(key);
      acc.push(q);
    }
    return acc;
  }, []);
};

export const isQuestionSaved = async (
  userId: string,
  questionKeyOrId: string,
  scope?: SaveScope,
): Promise<boolean> => {
  const key = questionKeyOrId.includes("|")
    ? questionKeyOrId
    : buildSavedQuestionKey(questionKeyOrId, scope);
  const { data, error } = await supabase
    .from("saved_questions")
    .select("id")
    .eq("user_id", userId)
    .eq("question_id", key)
    .maybeSingle();

  if (error) {
    console.error("Error checking saved question", error);
    return false;
  }
  return !!data;
};
