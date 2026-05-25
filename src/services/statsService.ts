import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserStats {
  totalSolved: number;
  daysActive: number;
  dailyActivity: Record<string, number>;
  topicProgress: Record<string, number>;
}

const DEFAULT_STATS: UserStats = {
  totalSolved: 0,
  daysActive: 0,
  dailyActivity: {},
  topicProgress: {}
};

// Generate today's date string in YYYY-MM-DD format based on local time
const getTodayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const getUserStats = async (userId: string): Promise<UserStats> => {
  try {
    const data = await AsyncStorage.getItem(`user_stats_${userId}`);
    if (data) {
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Error fetching stats", err);
  }
  return DEFAULT_STATS;
};

export const incrementQuestionsSolved = async (userId: string, topic: string) => {
  try {
    const stats = await getUserStats(userId);
    const today = getTodayStr();

    // Increment Total Solved
    stats.totalSolved += 1;

    // Increment Daily Activity
    if (!stats.dailyActivity[today]) {
      stats.dailyActivity[today] = 0;
      // If it's a brand new day they haven't been active on, increment days active
      stats.daysActive += 1;
    }
    stats.dailyActivity[today] += 1;

    // Increment Topic Progress
    const cleanTopic = topic.trim();
    if (!stats.topicProgress[cleanTopic]) {
      stats.topicProgress[cleanTopic] = 0;
    }
    stats.topicProgress[cleanTopic] += 1;

    await AsyncStorage.setItem(`user_stats_${userId}`, JSON.stringify(stats));
    return stats;
  } catch (err) {
    console.error("Error saving stats", err);
  }
};
