import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = '@scrollsense:data';

export type ReelEvent = {
  id: string;
  app: 'instagram' | 'youtube';
  startedAt: string;
  endedAt: string;
  durationMs: number;
};

export type DaySummary = {
  date: string; // YYYY-MM-DD
  reels: ReelEvent[];
};

type StoredData = {
  days: Record<string, DaySummary>;
};

type SessionState = {
  id: string;
  app: 'instagram' | 'youtube';
  startedAt: string;
  currentReelStartedAt: string;
  reelsInSession: number;
};

type Metrics = {
  totalReels: number;
  totalMs: number;
  avgMsPerReel: number;
};

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function createEmptyData(): StoredData {
  return { days: {} };
}

function computeMetrics(reels: ReelEvent[]): Metrics {
  if (reels.length === 0) {
    return { totalReels: 0, totalMs: 0, avgMsPerReel: 0 };
  }
  const totalMs = reels.reduce((sum, r) => sum + r.durationMs, 0);
  return {
    totalReels: reels.length,
    totalMs,
    avgMsPerReel: totalMs / reels.length,
  };
}

function formatMinutes(ms: number) {
  return ms / 1000 / 60;
}

export function useScrollSenseData() {
  const [data, setData] = useState<StoredData | null>(null);
  const [session, setSession] = useState<SessionState | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!raw) {
          setData(createEmptyData());
        } else {
          setData(JSON.parse(raw) as StoredData);
        }
      } catch (e) {
        console.warn('Failed to load ScrollSense data', e);
        setData(createEmptyData());
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!data) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch((e: unknown) => {
      console.warn('Failed to persist ScrollSense data', e);
    });
  }, [data]);

  const todayKey = getTodayKey();
  const todaySummary: DaySummary = useMemo(() => {
    if (!data) {
      return { date: todayKey, reels: [] };
    }
    return data.days[todayKey] ?? { date: todayKey, reels: [] };
  }, [data, todayKey]);

  const todayMetrics = useMemo(() => computeMetrics(todaySummary.reels), [todaySummary.reels]);

  const weeklySummaries = useMemo(() => {
    if (!data) return [];
    const keys = Object.keys(data.days).sort((a, b) => (a < b ? 1 : -1));
    return keys.slice(0, 7).map((date) => {
      const summary = data.days[date];
      return {
        date: summary.date,
        reels: summary.reels,
        metrics: computeMetrics(summary.reels),
      };
    });
  }, [data]);

  const startSession = (app: SessionState['app']) => {
    if (session) return;
    const now = new Date().toISOString();
    setSession({
      id: `${now}-${app}`,
      app,
      startedAt: now,
      currentReelStartedAt: now,
      reelsInSession: 0,
    });
  };

  const recordReelBoundary = () => {
    if (!session) return;
    const now = new Date().toISOString();
    const startedAt = session.currentReelStartedAt;
    const durationMs = Math.max(0, new Date(now).getTime() - new Date(startedAt).getTime());
    const reel: ReelEvent = {
      id: `${session.id}-reel-${session.reelsInSession + 1}`,
      app: session.app,
      startedAt,
      endedAt: now,
      durationMs,
    };

    setData((prev) => {
      const base = prev ?? createEmptyData();
      const key = getTodayKey();
      const existing = base.days[key] ?? { date: key, reels: [] };
      return {
        days: {
          ...base.days,
          [key]: {
            ...existing,
            reels: [...existing.reels, reel],
          },
        },
      };
    });

    setSession((prev) =>
      prev
        ? {
            ...prev,
            currentReelStartedAt: now,
            reelsInSession: prev.reelsInSession + 1,
          }
        : prev,
    );
  };

  const nextReel = () => {
    recordReelBoundary();
  };

  const endSession = () => {
    if (!session) return;
    recordReelBoundary();
    setSession(null);
  };

  const resetToday = async () => {
    setData((prev) => {
      if (!prev) return createEmptyData();
      const nextDays = { ...prev.days };
      delete nextDays[todayKey];
      return { days: nextDays };
    });
  };

  return {
    isLoading,
    session,
    startSession,
    nextReel,
    endSession,
    resetToday,
    today: {
      date: todaySummary.date,
      reels: todaySummary.reels,
      metrics: {
        ...todayMetrics,
        totalMinutes: formatMinutes(todayMetrics.totalMs),
        avgSecondsPerReel: todayMetrics.avgMsPerReel / 1000,
      },
    },
    weekly: weeklySummaries.map((s) => ({
      date: s.date,
      metrics: {
        totalReels: s.metrics.totalReels,
        totalMinutes: formatMinutes(s.metrics.totalMs),
        avgSecondsPerReel: s.metrics.avgMsPerReel / 1000,
      },
    })),
  };
}

