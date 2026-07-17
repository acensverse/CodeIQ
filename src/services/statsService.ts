import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';

export interface UserStats {
  totalSolved: number;
  daysActive: number;
  dailyActivity: Record<string, number>;
  topicProgress: Record<string, number>;
  topicOrder: string[];
  targets: Record<string, number>;
}

export const DEFAULT_TARGET = 50;

const DEFAULT_STATS: UserStats = {
  totalSolved: 0,
  daysActive: 0,
  dailyActivity: {},
  topicProgress: {},
  topicOrder: [],
  targets: {}
};

const getTodayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const toSupabaseRow = (userId: string, stats: UserStats) => ({
  id: userId,
  total_solved: stats.totalSolved,
  days_active: stats.daysActive,
  daily_activity: stats.dailyActivity,
  topic_progress: stats.topicProgress,
  topic_order: stats.topicOrder,
  targets: stats.targets,
  updated_at: new Date().toISOString(),
});

const fromSupabaseRow = (row: any): UserStats => {
  const topicProgress = row.topic_progress ?? {};
  let topicOrder: string[] = row.topic_order ?? [];

  for (const key of Object.keys(topicProgress)) {
    if (!topicOrder.includes(key)) {
      topicOrder.push(key);
    }
  }

  return {
    totalSolved: row.total_solved ?? 0,
    daysActive: row.days_active ?? 0,
    dailyActivity: row.daily_activity ?? {},
    topicProgress,
    topicOrder,
    targets: row.targets ?? {},
  };
};

export const getTopicTarget = (stats: UserStats, topic: string): number =>
  stats.targets[topic] || DEFAULT_TARGET;

export const getUserStats = async (userId: string): Promise<UserStats> => {
  try { await AsyncStorage.removeItem(`user_stats_${userId}`); } catch {}

  try {
    const { data: row, error } = await supabase
      .from('user_stats')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) console.error("Error fetching from Supabase", error);
    if (row) return fromSupabaseRow(row);
  } catch (err) {
    console.error("Error fetching from Supabase", err);
  }

  return DEFAULT_STATS;
};

export const updateTarget = async (userId: string, topic: string, target: number) => {
  const { data: row, error: fetchError } = await supabase
    .from('user_stats')
    .select('targets')
    .eq('id', userId)
    .maybeSingle();

  if (fetchError) {
    console.error("Error fetching targets", fetchError);
    return getUserStats(userId);
  }

  const currentTargets = row?.targets ?? {};
  currentTargets[topic] = target;

  const { error: updateError } = await supabase
    .from('user_stats')
    .update({ targets: currentTargets })
    .eq('id', userId);

  if (updateError) console.error("Supabase update error", updateError);

  return getUserStats(userId);
};

export const incrementQuestionsSolved = async (userId: string, topic: string) => {
  let stats = await getUserStats(userId);

  if (stats.totalSolved === 0 && Object.keys(stats.topicProgress).length === 0) {
    const { data: row } = await supabase
      .from('user_stats')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (row) stats = fromSupabaseRow(row);
  }

  const today = getTodayStr();

  stats.totalSolved += 1;

  if (!stats.dailyActivity[today]) {
    stats.dailyActivity[today] = 0;
    stats.daysActive += 1;
  }
  stats.dailyActivity[today] += 1;

  const cleanTopic = topic.trim();
  if (!stats.topicProgress[cleanTopic]) {
    stats.topicProgress[cleanTopic] = 0;
  }
  stats.topicProgress[cleanTopic] += 1;

  stats.topicOrder = stats.topicOrder.filter(t => t !== cleanTopic);
  stats.topicOrder.push(cleanTopic);

  const { error } = await supabase
    .from('user_stats')
    .upsert(toSupabaseRow(userId, stats), { onConflict: 'id' });

  if (error) console.error("Supabase sync error", error);

  return stats;
};
