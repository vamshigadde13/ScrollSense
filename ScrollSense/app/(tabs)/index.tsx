import { StyleSheet, View } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useScrollSenseData } from '@/hooks/use-scroll-sense-data';
import { TouchableOpacity } from 'react-native';
import { Link } from 'expo-router';

export default function HomeScreen() {
  const {
    isLoading,
    session,
    startSession,
    nextReel,
    endSession,
    resetToday,
    today,
  } = useScrollSenseData();

  const isActive = !!session;

  const handleStartInstagram = () => {
    if (!isActive) {
      startSession('instagram');
    }
  };

  const handleStartYoutube = () => {
    if (!isActive) {
      startSession('youtube');
    }
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#111827', dark: '#020617' }}
      headerImage={
        <ThemedView style={styles.headerContent}>
          <ThemedText type="subtitle" style={styles.badge}>
            ScrollSense
          </ThemedText>
          <ThemedText type="title" style={styles.headerTitle}>
            Track your reels, reclaim your time.
          </ThemedText>
          <ThemedText style={styles.headerSubtitle}>
            See how many reels you&apos;ve watched today and how long each scroll session really
            takes.
          </ThemedText>
        </ThemedView>
      }>
      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Today</ThemedText>
        <View style={styles.metricsRow}>
          <MetricCard
            label="Reels watched"
            value={today.metrics.totalReels.toString()}
            description="All apps tracked today"
          />
          <MetricCard
            label="Time spent"
            value={`${today.metrics.totalMinutes.toFixed(1)} min`}
            description="Across all reels"
          />
        </View>
        <View style={styles.metricsRow}>
          <MetricCard
            label="Avg per reel"
            value={`${today.metrics.avgSecondsPerReel.toFixed(1)} s`}
            description="Average watch time"
          />
        </View>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Live session</ThemedText>
        <ThemedText style={styles.helperText}>
          Start a session when you begin scrolling reels. Tap “Next reel” each time you swipe to a
          new reel, then end the session when you&apos;re done.
        </ThemedText>

        <Link href="/accessibility" asChild>
          <TouchableOpacity style={styles.permissionBanner}>
            <ThemedText style={styles.permissionTitle}>Enable automatic detection</ThemedText>
            <ThemedText style={styles.permissionText}>
              Turn on the ScrollSense accessibility service so we can detect reels automatically
              while you scroll.
            </ThemedText>
          </TouchableOpacity>
        </Link>

        <View style={styles.sessionCard}>
          <ThemedText type="defaultSemiBold" style={styles.sessionLabel}>
            Choose app
          </ThemedText>
          <View style={styles.appRow}>
            <ChoiceButton
              label="Instagram"
              active={isActive && session?.app === 'instagram'}
              disabled={isActive}
              onPress={handleStartInstagram}
            />
            <ChoiceButton
              label="YouTube Shorts"
              active={isActive && session?.app === 'youtube'}
              disabled={isActive}
              onPress={handleStartYoutube}
            />
          </View>

          <View style={styles.sessionStatusRow}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: isActive ? '#22c55e' : '#9ca3af' },
              ]}
            />
            <ThemedText style={styles.sessionStatusText}>
              {isLoading
                ? 'Loading your data...'
                : isActive
                  ? `Session running on ${session?.app === 'instagram' ? 'Instagram' : 'YouTube Shorts'}`
                  : 'No active session'}
            </ThemedText>
          </View>

          <View style={styles.sessionActions}>
            <PrimaryButton
              label={isActive ? 'Next reel' : 'Start session'}
              onPress={isActive ? nextReel : handleStartInstagram}
            />
            <SecondaryButton
              label={isActive ? 'End session' : 'Reset today'}
              onPress={isActive ? endSession : resetToday}
              destructive={!isActive}
            />
          </View>
        </View>
      </ThemedView>
    </ParallaxScrollView>
  );
}

type ButtonProps = {
  label: string;
  onPress: () => void;
};

type SecondaryButtonProps = ButtonProps & {
  destructive?: boolean;
};

type ChoiceButtonProps = ButtonProps & {
  active: boolean;
  disabled?: boolean;
};

type MetricCardProps = {
  label: string;
  value: string;
  description: string;
};

function MetricCard({ label, value, description }: MetricCardProps) {
  return (
    <ThemedView style={styles.metricCard}>
      <ThemedText style={styles.metricLabel}>{label}</ThemedText>
      <ThemedText type="title" style={styles.metricValue}>
        {value}
      </ThemedText>
      <ThemedText style={styles.metricDescription}>{description}</ThemedText>
    </ThemedView>
  );
}

function PrimaryButton({ label, onPress }: ButtonProps) {
  return (
    <TouchableOpacity style={styles.primaryButton} onPress={onPress}>
      <ThemedText style={styles.primaryButtonText}>{label}</ThemedText>
    </TouchableOpacity>
  );
}

function SecondaryButton({ label, onPress, destructive }: SecondaryButtonProps) {
  return (
    <TouchableOpacity
      style={[
        styles.secondaryButton,
        destructive && { borderColor: '#ef4444' },
      ]}
      onPress={onPress}>
      <ThemedText
        style={[
          styles.secondaryButtonText,
          destructive && { color: '#ef4444' },
        ]}>
        {label}
      </ThemedText>
    </TouchableOpacity>
  );
}

function ChoiceButton({ label, active, disabled, onPress }: ChoiceButtonProps) {
  return (
    <TouchableOpacity
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.choiceButton,
        active && { backgroundColor: '#111827', borderColor: '#111827' },
      ]}>
      <ThemedText
        style={[
          styles.choiceButtonText,
          active && { color: '#f9fafb' },
        ]}>
        {label}
      </ThemedText>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  headerContent: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 24,
    paddingBottom: 32,
    gap: 8,
  },
  badge: {
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  headerTitle: {
    maxWidth: 280,
  },
  headerSubtitle: {
    maxWidth: 320,
    opacity: 0.9,
  },
  section: {
    gap: 12,
    marginBottom: 24,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  helperText: {
    opacity: 0.8,
  },
  permissionBanner: {
    marginTop: 8,
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#e0f2fe',
    gap: 4,
  },
  permissionTitle: {
    fontWeight: '600',
  },
  permissionText: {
    fontSize: 13,
  },
  metricCard: {
    flex: 1,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: 4,
  },
  metricLabel: {
    fontSize: 13,
    opacity: 0.8,
  },
  metricValue: {
    marginTop: 4,
  },
  metricDescription: {
    fontSize: 12,
    opacity: 0.7,
  },
  sessionCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: 12,
  },
  sessionLabel: {
    marginBottom: 4,
  },
  appRow: {
    flexDirection: 'row',
    gap: 8,
  },
  sessionStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  sessionStatusText: {
    opacity: 0.9,
  },
  sessionActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: '#111827',
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#f9fafb',
    fontWeight: '600',
  },
  secondaryButton: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#d1d5db',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  secondaryButtonText: {
    fontWeight: '500',
  },
  choiceButton: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#d1d5db',
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceButtonText: {
    fontSize: 14,
  },
});

