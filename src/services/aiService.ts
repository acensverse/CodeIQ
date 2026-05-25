import { QuizQuestion } from '../constants/mockQuizData';
import { createClerkSupabaseClient, supabase } from '../lib/supabase';

const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY || '';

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

export async function generateCodingProblem(topic: string, difficulty: string, clerkToken?: string): Promise<QuizQuestion> {
  if (!GROQ_API_KEY) throw new Error("Groq API key is missing. Please set EXPO_PUBLIC_GROQ_API_KEY.");
  
  const prompt = getQuestionPrompt(topic, difficulty);

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${GROQ_API_KEY}` },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      response_format: { type: 'json_object' }
    })
  });
  
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  
  const generatedQuestion = extractJson<QuizQuestion>(data.choices[0].message.content);

  // Attempt to save to Supabase using Clerk token
  if (clerkToken) {
    try {
      const client = createClerkSupabaseClient(clerkToken);
      // Wait, we need the user's ID. 
      // Actually, when using JWT Templates, we can omit user_id from the insert if it's set by default in Postgres or we fetch it.
      // But Clerk's JWT has `sub` as the user_id.
      // Or we can just insert and let RLS handle it if we have `auth.uid()`.
      // The previous code explicitly set user_id. With Clerk's JWT template mapped to Supabase, `auth.uid()` resolves to the Clerk user ID.
      // So we can omit user_id in the insert if the DB default is `auth.uid()`.
      // Let's assume we can fetch the user ID from the Clerk JWT payload (it's a base64 string).
      // A simpler way: the user's ID is the `sub` claim in the token.
      
      const payloadBase64 = clerkToken.split('.')[1];
      const payload = JSON.parse(atob(payloadBase64));
      const userId = payload.sub;

      await client.from('generated_questions').insert({
        user_id: userId,
        topic: topic,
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
      model: 'llama-3.3-70b-versatile',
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
          model: 'llama-3.3-70b-versatile',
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
      // Optional: break or retry
      break;
    }
  }
}

export async function fetchGlobalPrebuiltQuestion(topic: string, difficulty: string, seenIds: string[] = []): Promise<QuizQuestion> {
  // Use anon client to fetch across all users, assuming RLS allows SELECT for all
  const { data, error } = await supabase
    .from('generated_questions')
    .select('question_data')
    .eq('topic', topic)
    .eq('difficulty', difficulty);

  if (error || !data || data.length === 0) {
    throw new Error("No prebuilt questions found for this topic and difficulty. Try generating some first!");
  }

  const unseenData = data.filter(row => !seenIds.includes((row.question_data as QuizQuestion).id));

  if (unseenData.length === 0) {
    throw new Error("You've answered all prebuilt questions for this topic! Generate more to keep playing.");
  }

  // Pick a random question from the pool
  const randomIndex = Math.floor(Math.random() * unseenData.length);
  return unseenData[randomIndex].question_data as QuizQuestion;
}
