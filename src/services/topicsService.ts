import { supabase } from "./supabase";
import { CANONICAL_TOPICS } from "../types/topic";

export type TopicRow = {
  id: string;
  slug: string;
  display_name: string;
  icon: string;
  color: string;
  active: boolean;
};

export const seedTopics = async (): Promise<void> => {
  const { data: existing } = await supabase.from("topics").select("slug");
  const existingSlugs = new Set((existing ?? []).map((r: any) => r.slug));

  const toInsert = CANONICAL_TOPICS.filter((t) => !existingSlugs.has(t.id)).map(
    (t) => ({
      slug: t.id,
      display_name: t.name,
      icon: t.icon,
      color: t.iconColor,
      active: true,
    }),
  );

  if (toInsert.length > 0) {
    await supabase.from("topics").insert(toInsert);
  }
};

export const fetchTopics = async (): Promise<TopicRow[]> => {
  const { data } = await supabase
    .from("topics")
    .select("*")
    .eq("active", true)
    .order("slug");
  return (data ?? []) as TopicRow[];
};

export const getTopicBySlug = async (
  slug: string,
): Promise<TopicRow | null> => {
  const { data } = await supabase
    .from("topics")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  return (data ?? null) as TopicRow | null;
};

export const topicSlugToDisplayName = (slug: string): string => {
  const found = CANONICAL_TOPICS.find((t) => t.id === slug);
  if (found) return found.name;
  return slug.charAt(0).toUpperCase() + slug.slice(1);
};
