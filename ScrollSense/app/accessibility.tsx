import { Platform, StyleSheet, View } from 'react-native';
import * as IntentLauncher from 'expo-intent-launcher';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { TouchableOpacity } from 'react-native';

export default function AccessibilityScreen() {
  const isAndroid = Platform.OS === 'android';

  const openAccessibilitySettings = async () => {
    if (!isAndroid) return;
    try {
      await IntentLauncher.startActivityAsync(
        IntentLauncher.ActivityAction.ACCESSIBILITY_SETTINGS,
      );
    } catch (error) {
      console.warn('Failed to open accessibility settings', error);
    }
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#020617', dark: '#000000' }}
      headerImage={
        <IconSymbol
          size={260}
          color="#1f2937"
          name="lock.shield"
          style={styles.headerImage}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Enable accessibility tracking</ThemedText>
        <ThemedText style={styles.subtitle}>
          ScrollSense uses Android&apos;s Accessibility service to detect when you&apos;re viewing
          Instagram Reels or YouTube Shorts. We never read your messages or content — only app and
          scroll behavior.
        </ThemedText>
      </ThemedView>

      <ThemedView style={styles.card}>
        <ThemedText type="subtitle">What permission are we asking for?</ThemedText>
        <ThemedText style={styles.bodyText}>
          On Android, Accessibility services can observe which app is on screen and basic
          interactions like scrolling. ScrollSense needs this to:
        </ThemedText>
        <View style={styles.bulletList}>
          <BulletPoint text="Detect when Instagram or YouTube is open" />
          <BulletPoint text="Estimate when a new reel or short starts" />
          <BulletPoint text="Measure how long you spend in a scroll session" />
        </View>
      </ThemedView>

      <ThemedView style={styles.card}>
        <ThemedText type="subtitle">What ScrollSense does NOT do</ThemedText>
        <View style={styles.bulletList}>
          <BulletPoint text="No reading of messages, captions, or comments" />
          <BulletPoint text="No screen recording or screenshots" />
          <BulletPoint text="No audio recording" />
          <BulletPoint text="No ads or content tracking" />
        </View>
      </ThemedView>

      <ThemedView style={styles.card}>
        <ThemedText type="subtitle">How to enable it</ThemedText>
        {isAndroid ? (
          <>
            <ThemedText style={styles.bodyText}>
              1. Tap the button below to open Android Accessibility settings.{'\n'}
              2. Find &quot;ScrollSense&quot; in the list of services.{'\n'}
              3. Turn it on and confirm.
            </ThemedText>
            <TouchableOpacity style={styles.primaryButton} onPress={openAccessibilitySettings}>
              <ThemedText style={styles.primaryButtonText}>
                Open Accessibility settings
              </ThemedText>
            </TouchableOpacity>
          </>
        ) : (
          <ThemedText style={styles.bodyText}>
            Accessibility-based tracking is only available on Android. You can still use
            ScrollSense manually to track your scroll sessions.
          </ThemedText>
        )}
      </ThemedView>
    </ParallaxScrollView>
  );
}

type BulletPointProps = {
  text: string;
};

function BulletPoint({ text }: BulletPointProps) {
  return (
    <View style={styles.bulletRow}>
      <View style={styles.bulletDot} />
      <ThemedText style={styles.bulletText}>{text}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  headerImage: {
    bottom: -40,
    right: -40,
    position: 'absolute',
  },
  titleContainer: {
    gap: 8,
    marginBottom: 24,
  },
  subtitle: {
    opacity: 0.85,
  },
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: 8,
    marginBottom: 16,
  },
  bodyText: {
    opacity: 0.85,
  },
  bulletList: {
    marginTop: 4,
    gap: 4,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    marginTop: 6,
    backgroundColor: '#111827',
  },
  bulletText: {
    flex: 1,
    opacity: 0.9,
  },
  primaryButton: {
    marginTop: 12,
    borderRadius: 999,
    backgroundColor: '#111827',
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#f9fafb',
    fontWeight: '600',
  },
});

