import { QuizQuestion } from "../constants/mockQuizData";

export type CachedQuizMeta = {
  topicSlug: string;
  subtopicSlug?: string | null;
};

let cachedQuestions: QuizQuestion[] | null = null;
let cachedMeta: CachedQuizMeta | null = null;

export const setCachedQuestions = (questions: QuizQuestion[], meta?: CachedQuizMeta) => {
  cachedQuestions = questions;
  cachedMeta = meta ?? null;
};

export const getCachedQuestions = (): QuizQuestion[] | null => {
  const questions = cachedQuestions;
  cachedQuestions = null;
  cachedMeta = null;
  return questions;
};

export const getCachedMeta = (): CachedQuizMeta | null => {
  return cachedMeta;
};

export const clearCache = () => {
  cachedQuestions = null;
  cachedMeta = null;
};
