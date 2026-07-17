import { supabase } from "./supabase";
import { normalizeSlug, displayNameFromSlug, Subtopic, CORE_SUBTOPICS } from "../types/topic";
import { topicSlugToDisplayName } from "./topicsService";

const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY || "";
const AI_MODEL = "llama-3.1-8b-instant";

const rowToSubtopic = (row: any): Subtopic => ({
  id: row.id,
  topicSlug: row.topic_slug,
  slug: row.slug,
  displayName: row.display_name || displayNameFromSlug(row.slug),
  usageCount: row.usage_count ?? 0,
  createdByUser: row.created_by_user ?? false,
  difficulty: row.difficulty === "beginner" || row.difficulty === "intermediate" || row.difficulty === "advanced"
    ? row.difficulty
    : undefined,
});

export const normalizeSubtopic = (text: string): string => normalizeSlug(text);

export const createSubtopicIfMissing = async (
  topicSlug: string,
  displayName: string,
  createdByUser = false,
  difficulty?: "beginner" | "intermediate" | "advanced",
): Promise<Subtopic | null> => {
  const slug = normalizeSubtopic(displayName);
  if (!slug) return null;

  const { data: existing } = await supabase
    .from("subtopics")
    .select("*")
    .eq("topic_slug", topicSlug)
    .eq("slug", slug)
    .maybeSingle();

  if (existing) {
    const updateData: Record<string, any> = { usage_count: (existing.usage_count ?? 0) + 1 };
    if (createdByUser) updateData.created_by_user = true;
    if (difficulty) updateData.difficulty = difficulty;
    await supabase
      .from("subtopics")
      .update(updateData)
      .eq("id", existing.id);
    return rowToSubtopic({ ...existing, ...updateData });
  }

  const { data } = await supabase
    .from("subtopics")
    .insert({
      topic_slug: topicSlug,
      slug,
      display_name: displayName.trim(),
      usage_count: 1,
      created_by_user: createdByUser,
      difficulty: difficulty ?? null,
    })
    .select()
    .maybeSingle();

  return data ? rowToSubtopic(data) : null;
};

export const incrementSubtopicUsage = async (
  topicSlug: string,
  slug: string,
): Promise<void> => {
  await supabase.rpc("increment_subtopic_usage", {
    p_topic_slug: topicSlug,
    p_slug: slug,
  });
};

export const deleteSubtopicsByTopic = async (
  topicSlug: string,
  slugs: string[],
): Promise<void> => {
  if (slugs.length === 0) return;
  await supabase.from("subtopics").delete().eq("topic_slug", topicSlug).in("slug", slugs);
};

export const fetchSubtopicsByTopic = async (
  topicSlug: string,
): Promise<Subtopic[]> => {
  const { data } = await supabase
    .from("subtopics")
    .select("*")
    .eq("topic_slug", topicSlug)
    .order("usage_count", { ascending: false });
  return (data ?? []).map(rowToSubtopic);
};

export const fetchRecentSubtopics = async (
  _topicSlug: string,
): Promise<Subtopic[]> => {
  const { data } = await supabase
    .from("subtopics")
    .select("*")
    .eq("topic_slug", _topicSlug)
    .eq("created_by_user", true)
    .order("created_at", { ascending: false })
    .limit(5);
  return (data ?? []).map(rowToSubtopic);
};

export const fetchPopularSubtopics = async (
  topicSlug: string,
): Promise<Subtopic[]> => {
  const { data } = await supabase
    .from("subtopics")
    .select("*")
    .eq("topic_slug", topicSlug)
    .eq("created_by_user", true)
    .order("usage_count", { ascending: false })
    .limit(8);
  return (data ?? []).map(rowToSubtopic);
};

export const seedCoreSubtopics = async (topicSlug: string): Promise<void> => {
  const names = CORE_SUBTOPICS[topicSlug];
  if (!names) return;
  for (const name of names) {
    try {
      const slug = normalizeSubtopic(name);
      const { data: existing } = await supabase
        .from("subtopics")
        .select("id")
        .eq("topic_slug", topicSlug)
        .eq("slug", slug)
        .maybeSingle();
      if (!existing) {
        await supabase.from("subtopics").insert({
          topic_slug: topicSlug,
          slug,
          display_name: name,
          usage_count: 0,
          created_by_user: false,
        });
      }
    } catch {
      // skip failed insert
    }
  }
};

export const fetchCoreSubtopics = async (
  topicSlug: string,
): Promise<Subtopic[]> => {
  const names = CORE_SUBTOPICS[topicSlug];
  if (!names) return [];
  const slugs = names.map((s) => normalizeSubtopic(s));
  const { data } = await supabase
    .from("subtopics")
    .select("*")
    .eq("topic_slug", topicSlug)
    .in("slug", slugs)
    .limit(30);
  return (data ?? []).map(rowToSubtopic);
};

export const getCoreSubtopicsLocal = (topicSlug: string): Subtopic[] => {
  const names = CORE_SUBTOPICS[topicSlug];
  if (!names) return [];
  return names.map((name) => ({
    id: "0",
    topicSlug,
    slug: normalizeSubtopic(name),
    displayName: name,
    usageCount: 0,
    createdByUser: false,
  }));
};

export const searchSubtopics = async (
  topicSlug: string,
  query: string,
): Promise<Subtopic[]> => {
  if (!query.trim()) return [];
  const q = query.toLowerCase();
  const local = getCoreSubtopicsLocal(topicSlug).filter((st) =>
    st.displayName.toLowerCase().includes(q),
  );
  const { data } = await supabase
    .from("subtopics")
    .select("*")
    .eq("topic_slug", topicSlug)
    .ilike("display_name", `%${query}%`)
    .limit(20);
  const dbItems = (data ?? []).map(rowToSubtopic);
  const dbSlugs = new Set(dbItems.map((st) => st.slug));
  return [...dbItems, ...local.filter((st) => !dbSlugs.has(st.slug))];
};

export const fetchAISuggestedSubtopics = async (
  topicSlug: string,
  forceRefresh = false,
): Promise<Subtopic[]> => {
  const { data: existing } = await supabase
    .from("subtopics")
    .select("*")
    .eq("topic_slug", topicSlug)
    .order("created_at", { ascending: false });

  const results: Subtopic[] = (existing ?? []).map(rowToSubtopic);

  if (!GROQ_API_KEY) return results;

  // Skip API call if we already have AI-suggested subtopics (ones with difficulty) and not forcing refresh
  const hasAiSuggestions = results.some((r) => r.difficulty);
  if (hasAiSuggestions && !forceRefresh) return results;

  const topicName = topicSlugToDisplayName(topicSlug);
  const existingNames = results.map((r) => r.displayName);

  try {
    const res = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: AI_MODEL,
          messages: [
            {
              role: "user",
              content: `Suggest 3 new focus areas for learning ${topicName} programming — one beginner, one intermediate, and one advanced — that are NOT any of: ${existingNames.join(", ")}. Return ONLY JSON: { "subtopics": [{ "name": "...", "difficulty": "beginner"|"intermediate"|"advanced" }, ...] }`,
            },
          ],
          temperature: 0.9,
          response_format: { type: "json_object" },
        }),
      },
    );

    const data = await res.json();
    if (data.error) return results;

    const raw = data.choices[0].message.content;
    const parsed = JSON.parse(raw);
    const list: { name: string; difficulty?: string }[] = Array.isArray(parsed)
      ? parsed
      : parsed.subtopics ?? parsed.topics ?? [];

    for (const item of list) {
      const name = typeof item === "string" ? item : item.name;
      const difficulty = typeof item === "string" ? undefined : item.difficulty;
      const saved = await createSubtopicIfMissing(topicSlug, name, false, difficulty === "beginner" || difficulty === "intermediate" || difficulty === "advanced" ? difficulty : undefined);
      if (saved) {
        results.unshift(saved);
      }
    }
  } catch {
    // ignore
  }

  return results;
};

export const buildFocusAreaSections = async (
  topicSlug: string,
  forceRefresh = false,
): Promise<{ heading: string; subtopics: Subtopic[] }[]> => {
  const [recent, popular, ai] = await Promise.all([
    fetchRecentSubtopics(topicSlug),
    fetchPopularSubtopics(topicSlug),
    fetchAISuggestedSubtopics(topicSlug, forceRefresh),
  ]);

  const sections: { heading: string; subtopics: Subtopic[] }[] = [];

  if (recent.length > 0) {
    sections.push({ heading: "Recent", subtopics: recent });
  }

  if (popular.length > 0) {
    const popularExclRecent = popular.filter(
      (p) => !recent.some((r) => r.slug === p.slug),
    );
    if (popularExclRecent.length > 0) {
      sections.push({ heading: "Popular", subtopics: popularExclRecent });
    }
  }

  if (ai.length > 0) {
    const existing = [...recent, ...popular];
    const aiExclExisting = ai.filter(
      (a) => !existing.some((e) => e.slug === a.slug),
    );
    sections.push({ heading: "Suggested", subtopics: aiExclExisting });
  } else {
    sections.push({ heading: "Suggested", subtopics: [] });
  }

  return sections;
};

export const generatePromptTopic = (
  topicSlug: string,
  subtopicSlug?: string | null,
): string => {
  const topicName = topicSlugToDisplayName(topicSlug);
  if (subtopicSlug) {
    const stName = displayNameFromSlug(subtopicSlug);
    return `${topicName}: ${stName}`;
  }
  return topicName;
};

export const getCombinedTopicLabel = (
  topicSlug: string,
  subtopicSlug?: string | null,
): string => {
  const topicName = topicSlugToDisplayName(topicSlug);
  if (subtopicSlug) {
    return `${topicName} - ${displayNameFromSlug(subtopicSlug)}`;
  }
  return topicName;
};
