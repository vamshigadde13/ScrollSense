import { StyleSheet, View } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useScrollSenseData } from '@/hooks/use-scroll-sense-data';

export default function WeeklyAnalyticsScreen() {
  const { weekly } = useScrollSenseData();

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#0f172a', dark: '#020617' }}
      headerImage={
        <IconSymbol
          size={260}
          color="#1e293b"
          name="chart.bar.xaxis"
          style={styles.headerImage}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Weekly analytics</ThemedText>
        <ThemedText style={styles.subtitle}>
          See your reels, time spent, and average watch time for the last 7 days.
        </ThemedText>
      </ThemedView>

      {weekly.length === 0 ? (
        <ThemedView style={styles.emptyState}>
          <ThemedText type="subtitle">No data yet</ThemedText>
          <ThemedText style={styles.emptyText}>
            Start a session from the Home tab while you scroll reels to see your weekly trends
            here.
          </ThemedText>
        </ThemedView>
      ) : (
        <ThemedView style={styles.listContainer}>
          {weekly.map((day) => {
            const barWidth = Math.min(100, day.metrics.totalReels * 4);
            return (
              <ThemedView key={day.date} style={styles.rowCard}>
                <View style={styles.rowHeader}>
                  <ThemedText type="defaultSemiBold">
                    {new Date(day.date).toLocaleDateString(undefined, {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </ThemedText>
                  <ThemedText style={styles.rowReels}>
                    {day.metrics.totalReels} reels
                  </ThemedText>
                </View>

                <View style={styles.barBackground}>
                  <View style={[styles.barFill, { width: `${barWidth}%` }]} />
                </View>

                <View style={styles.rowStats}>
                  <ThemedText style={styles.statText}>
                    {day.metrics.totalMinutes.toFixed(1)} min
                  </ThemedText>
                  <ThemedText style={styles.statText}>
                    {day.metrics.avgSecondsPerReel.toFixed(1)} s / reel
                  </ThemedText>
                </View>
              </ThemedView>
            );
          })}
        </ThemedView>
      )}
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerImage: {
    bottom: -50,
    right: -60,
    position: 'absolute',
  },
  titleContainer: {
    gap: 8,
    marginBottom: 24,
  },
  subtitle: {
    opacity: 0.8,
  },
  emptyState: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: 8,
  },
  emptyText: {
    opacity: 0.8,
  },
  listContainer: {
    gap: 12,
  },
  rowCard: {
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: 8,
  },
  rowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowReels: {
    opacity: 0.8,
  },
  barBackground: {
    height: 6,
    borderRadius: 999,
    backgroundColor: '#e5e7eb',
    overflow: 'hidden',
    marginTop: 4,
  },
  barFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#0f172a',
  },
  rowStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  statText: {
    opacity: 0.85,
    fontSize: 13,
  },
});

