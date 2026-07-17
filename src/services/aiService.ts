import { QuizQuestion } from '../constants/mockQuizData';
import { createClerkSupabaseClient, supabase } from '../lib/supabase';
import { generatePromptTopic, normalizeSubtopic } from './subtopicsService';
import { topicSlugToDisplayName } from './topicsService';

const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY || '';
const AI_MODEL = 'llama-3.1-8b-instant';

const getQuestionPrompt = (topic: string, difficulty: string) => `You are an expert coding instructor. Generate a challenging multiple-choice programming question about ${topic} at a ${difficulty} difficulty level. 
Return ONLY a valid, raw JSON object with this exact structure (no markdown, no code blocks):
{
  "id": "generated_id",
  "title": "string",
  "codeSnippet": "string (or empty string)",
  "language": "string",
  "options": [
    { "id": "opt1", "text": "string", "isCorrect": boolean },
    { "id": "opt2", "text": "string", "isCorrect": boolean },
    { "id": "opt3", "text": "string", "isCorrect": boolean },
    { "id": "opt4", "text": "string", "isCorrect": boolean }
  ],
  "analysis": {
    "correctAnswer": "string",
    "keyTrick": "string",
    "explanation": "string",
    "trickToRemember": "string"
  }
}
Ensure there are exactly 4 options and exactly 1 is correct.`;

const extractJson = <T>(text: string): T => {
  try {
    const match = text.match(/\{[\s\S]*\}/);
    return match ? JSON.parse(match[0]) : JSON.parse(text);
  } catch (e) {
    throw new Error("Failed to parse JSON from AI response.");
  }
};

export function validateQuestion(q: QuizQuestion): string | null {
  if (!q || typeof q !== "object") return "question is missing or malformed";
  if (!q.id || typeof q.id !== "string" || !q.id.trim()) return "missing id";
  if (!q.title || typeof q.title !== "string" || !q.title.trim()) return "missing or empty title";
  if (!q.language || typeof q.language !== "string" || !q.language.trim()) return "missing or empty language";

  if (!Array.isArray(q.options) || q.options.length !== 4) return "must have exactly 4 options";

  const validOptions = q.options.every((o) => o && typeof o.id === "string" && typeof o.text === "string");
  if (!validOptions) return "option is malformed";

  const texts = q.options.map((o) => o.text.trim().toLowerCase());
  if (new Set(texts).size !== texts.length) return "duplicate option text";

  const correct = q.options.filter((o) => o.isCorrect === true);
  if (correct.length !== 1) return `expected 1 correct answer, got ${correct.length}`;

  if (!q.analysis || typeof q.analysis !== "object") return "missing analysis object";

  const analysisFields: (keyof NonNullable<QuizQuestion["analysis"]>)[] = [
    "correctAnswer",
    "keyTrick",
    "explanation",
    "trickToRemember",
  ];

  for (const field of analysisFields) {
    const val = q.analysis[field];
    if (!val || typeof val !== "string" || !val.trim()) return `analysis.${field} is missing or empty`;
  }

  return null;
}

export async function generateCodingProblem(topic: string, difficulty: string, clerkToken?: string): Promise<QuizQuestion> {
  if (!GROQ_API_KEY) throw new Error("Groq API key is missing. Please set EXPO_PUBLIC_GROQ_API_KEY.");

  const prompt = getQuestionPrompt(topic, difficulty);

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${GROQ_API_KEY}` },
    body: JSON.stringify({
      model: AI_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      response_format: { type: 'json_object' }
    })
  });

  const data = await res.json();
  if (data.error) throw new Error(data.error.message);

  const generatedQuestion = extractJson<QuizQuestion>(data.choices[0].message.content);
  const validationError = validateQuestion(generatedQuestion);
  if (validationError) {
    throw new Error(`Invalid AI question: ${validationError}`);
  }

  if (clerkToken) {
    try {
      const client = createClerkSupabaseClient(clerkToken);
      const payloadBase64 = clerkToken.split('.')[1];
      const payload = JSON.parse(atob(payloadBase64));
      const userId = payload.sub;

      await client.from('generated_questions').insert({
        user_id: userId,
        topic: topic,
        topic_slug: normalizeSubtopic(topic),
        difficulty: difficulty,
        question_data: generatedQuestion
      });
    } catch (err) {
      console.warn("Failed to save question to Supabase:", err);
    }
  }

  return generatedQuestion;
}

export async function fetchWeakPointAnalysis(question: QuizQuestion, wrongAnswerId: string): Promise<string> {
  if (!GROQ_API_KEY) throw new Error("Groq API key is missing. Please set EXPO_PUBLIC_GROQ_API_KEY.");

  const wrongOption = question.options.find(o => o.id === wrongAnswerId);
  const correctOption = question.options.find(o => o.isCorrect);
  
  const prompt = `Given this coding question: "${question.title}"
Code snippet: "${question.codeSnippet}"
Correct answer: "${correctOption?.text}". 
The user incorrectly chose: "${wrongOption?.text}". 
Write a brief, encouraging explanation (max 3 sentences) of what specific misconception led to choosing this wrong answer, and how to correct it.
Return ONLY a valid, raw JSON object with this exact structure (no markdown):
{ "weakPointAnalysis": "string" }`;

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${GROQ_API_KEY}` },
    body: JSON.stringify({
      model: AI_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      response_format: { type: 'json_object' }
    })
  });
  
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  
  const parsed = extractJson<{ weakPointAnalysis: string }>(data.choices[0].message.content);
  return parsed.weakPointAnalysis;
}

const getBatchQuestionPrompt = (topic: string, difficulty: string, count: number) => `You are an expert coding instructor. Generate exactly ${count} challenging multiple-choice programming questions about ${topic} at a ${difficulty} difficulty level. 
Return ONLY a valid, raw JSON object with this exact structure (no markdown, no code blocks):
{
  "questions": [
    {
      "id": "generated_id",
      "title": "string",
      "codeSnippet": "string (or empty string)",
      "language": "string",
      "options": [
        { "id": "opt1", "text": "string", "isCorrect": boolean },
        { "id": "opt2", "text": "string", "isCorrect": boolean },
        { "id": "opt3", "text": "string", "isCorrect": boolean },
        { "id": "opt4", "text": "string", "isCorrect": boolean }
      ],
      "analysis": {
        "correctAnswer": "string",
        "keyTrick": "string",
        "explanation": "string",
        "trickToRemember": "string"
      }
    }
  ]
}
Ensure there are exactly 4 options and exactly 1 is correct for each question. Return exactly ${count} questions.`;

export async function generateBatchInChunks(topic: string, difficulty: string, totalCount: number, clerkToken: string, onProgress?: (count: number) => void): Promise<void> {
  const CHUNK_SIZE = 5;
  let generatedCount = 0;

  const client = createClerkSupabaseClient(clerkToken);
  const payloadBase64 = clerkToken.split('.')[1];
  const payload = JSON.parse(atob(payloadBase64));
  const userId = payload.sub;

  while (generatedCount < totalCount) {
    const remaining = totalCount - generatedCount;
    const currentBatchSize = Math.min(CHUNK_SIZE, remaining);

    const prompt = getBatchQuestionPrompt(topic, difficulty, currentBatchSize);

    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${GROQ_API_KEY}` },
        body: JSON.stringify({
      model: AI_MODEL,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7,
          response_format: { type: 'json_object' }
        })
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error.message);

      const parsed = extractJson<{ questions: QuizQuestion[] }>(data.choices[0].message.content);

      const inserts = parsed.questions.map(q => ({
        user_id: userId,
        topic: topic,
        topic_slug: normalizeSubtopic(topic),
        difficulty: difficulty,
        question_data: q
      }));

      const { error: insertError } = await client.from('generated_questions').insert(inserts);
      if (insertError) {
        console.error("Supabase Insert Error:", insertError);
        throw new Error(insertError.message);
      }

      generatedCount += parsed.questions.length;
      if (onProgress) onProgress(generatedCount);
    } catch (err) {
      console.warn("Failed to generate batch chunk:", err);
      break;
    }
  }
}

export async function fetchGlobalPrebuiltQuestion(
  topicSlug: string,
  difficulty: string,
  seenIds: string[] = [],
  subtopicSlug?: string | null,
): Promise<QuizQuestion> {
  const buildQuery = (exactDifficulty: boolean) => {
    const displayName = topicSlugToDisplayName(topicSlug);
    let q = supabase
      .from('generated_questions')
      .select('question_data')
      .or(`topic_slug.eq.${topicSlug},topic.eq.${topicSlug},topic.eq.${displayName}`);
    if (exactDifficulty) q = q.eq('difficulty', difficulty);
    if (subtopicSlug) q = q.eq('subtopic_slug', subtopicSlug);
    return q;
  };

  let { data, error } = await buildQuery(true);

  // Fall back to any difficulty if exact difficulty returns nothing
  if (error || !data || data.length === 0) {
    const fallback = await buildQuery(false);
    data = fallback.data;
    error = fallback.error;
  }

  if (error || !data || data.length === 0) {
    throw new Error("No prebuilt questions found for this topic and difficulty. Try generating some first!");
  }

  const unseenData = data.filter(row => !seenIds.includes((row.question_data as QuizQuestion).id));

  if (unseenData.length === 0) {
    throw new Error("You've answered all prebuilt questions for this topic! Generate more to keep playing.");
  }

  const randomIndex = Math.floor(Math.random() * unseenData.length);
  return unseenData[randomIndex].question_data as QuizQuestion;
}

export async function generateBatchQuestions(
  topicSlug: string,
  difficulty: string,
  totalCount: number,
  userId?: string,
  onProgress?: (count: number) => void,
  subtopicSlug?: string | null,
): Promise<QuizQuestion[]> {
  const CHUNK_SIZE = 5;
  const allQuestions: QuizQuestion[] = [];
  const promptTopic = generatePromptTopic(topicSlug, subtopicSlug);

  while (allQuestions.length < totalCount) {
    const remaining = totalCount - allQuestions.length;
    const currentBatchSize = Math.min(CHUNK_SIZE, remaining);

    const prompt = getBatchQuestionPrompt(promptTopic, difficulty, currentBatchSize);

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${GROQ_API_KEY}` },
      body: JSON.stringify({
        model: AI_MODEL,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        response_format: { type: "json_object" },
      }),
    });

    const data = await res.json();
    if (data.error) throw new Error(data.error.message);

    const parsed = extractJson<{ questions: QuizQuestion[] }>(data.choices[0].message.content);

    const validQuestions: QuizQuestion[] = [];
    for (const q of parsed.questions) {
      const err = validateQuestion(q);
      if (err) {
        console.warn(`Skipping invalid question (${err}):`, q.id || "(no id)");
        continue;
      }

      q.id = `${q.id}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const { error: insertError } = await supabase.from("generated_questions").insert({
        user_id: userId || null,
        topic: promptTopic,
        topic_slug: topicSlug,
        difficulty,
        question_data: q,
      });
      if (insertError) {
        console.warn("Failed to save question to generated_questions table:", insertError);
      }
      validQuestions.push(q);
    }

    allQuestions.push(...validQuestions);
    if (onProgress) onProgress(allQuestions.length);
  }

  return allQuestions;
}

export async function generateQuestionsFromText(
  textContent: string,
  totalCount: number,
  onProgress?: (count: number) => void,
): Promise<QuizQuestion[]> {
  const CHUNK_SIZE = 5;
  const allQuestions: QuizQuestion[] = [];

  const textExcerpt = textContent.slice(0, 6000);

  const validationRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${GROQ_API_KEY}` },
    body: JSON.stringify({
      model: AI_MODEL,
      messages: [
        { role: "system", content: "You are a content validator. Your only job is to determine if the provided text is about computer science, programming, software engineering, data structures, algorithms, or related technical topics. Respond with a JSON object: {\"isCsRelated\": boolean, \"reason\": \"string\"}. Set isCsRelated to false for gibberish, non-technical content, unrelated subjects (history, cooking, sports, etc.), or empty/meaningless text." },
        { role: "user", content: `Analyze this content and tell me if it's related to computer science:\n\n${textExcerpt}` },
      ],
      temperature: 0.1,
      response_format: { type: "json_object" },
    }),
  });

  const validationData = await validationRes.json();
  if (validationData.error) throw new Error(validationData.error.message);

  const validation = extractJson<{ isCsRelated: boolean; reason: string }>(validationData.choices[0].message.content);

  if (!validation.isCsRelated) {
    throw new Error("NOT_CS_CONTENT");
  }

  while (allQuestions.length < totalCount) {
    const remaining = totalCount - allQuestions.length;
    const currentBatchSize = Math.min(CHUNK_SIZE, remaining);

    const prompt = `You are an expert coding instructor. Based on the following notes/content, generate exactly ${currentBatchSize} multiple-choice questions. The content has been verified to be about computer science.

CRITICAL: Only generate questions that test computer science, programming, or software engineering knowledge. Reject any non-CS content in the notes.

Notes content:
${textExcerpt}

Return ONLY a valid, raw JSON object with this exact structure (no markdown, no code blocks):
{
  "questions": [
    {
      "id": "generated_id",
      "title": "string",
      "codeSnippet": "string (or empty string)",
      "language": "string",
      "options": [
        { "id": "opt1", "text": "string", "isCorrect": boolean },
        { "id": "opt2", "text": "string", "isCorrect": boolean },
        { "id": "opt3", "text": "string", "isCorrect": boolean },
        { "id": "opt4", "text": "string", "isCorrect": boolean }
      ],
      "analysis": {
        "correctAnswer": "string",
        "keyTrick": "string",
        "explanation": "string",
        "trickToRemember": "string"
      }
    }
  ]
}
Ensure there are exactly 4 options and exactly 1 is correct for each question. Return exactly ${currentBatchSize} questions.`;

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${GROQ_API_KEY}` },
      body: JSON.stringify({
        model: AI_MODEL,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        response_format: { type: "json_object" },
      }),
    });

    const data = await res.json();
    if (data.error) throw new Error(data.error.message);

    const parsed = extractJson<{ questions: QuizQuestion[] }>(data.choices[0].message.content);

    const validQuestions: QuizQuestion[] = [];
    for (const q of parsed.questions) {
      const err = validateQuestion(q);
      if (err) {
        console.warn(`Skipping invalid question (${err}):`, q.id || "(no id)");
        continue;
      }
      q.id = `${q.id}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      validQuestions.push(q);
    }

    allQuestions.push(...validQuestions);
    if (onProgress) onProgress(allQuestions.length);
  }

  return allQuestions;
}

export async function fetchGeneratedQuestionsForQuiz(
  topicSlug: string,
  difficulty: string,
  subtopicSlug?: string | null,
): Promise<QuizQuestion[]> {
  const displayName = topicSlugToDisplayName(topicSlug);
  let query = supabase
    .from("generated_questions")
    .select("question_data")
    .or(`topic_slug.eq.${topicSlug},topic.eq.${topicSlug},topic.eq.${displayName}`);

  if (difficulty) {
    query = query.eq("difficulty", difficulty);
  }

  if (subtopicSlug) {
    query = query.eq("subtopic_slug", subtopicSlug);
  }

  const { data, error } = await query;
  if (error) {
    console.warn("Failed to fetch generated questions:", error);
    return [];
  }

  const seen = new Set<string>();
  return (data ?? []).reduce<QuizQuestion[]>((acc, row: any) => {
    const q = row.question_data as QuizQuestion;
    if (!q || !q.id || seen.has(q.id)) return acc;
    const err = validateQuestion(q);
    if (err) {
      console.warn(`Skipping invalid saved question (${err}):`, q.id || "(no id)");
      return acc;
    }
    seen.add(q.id);
    acc.push(q);
    return acc;
  }, []);
}
