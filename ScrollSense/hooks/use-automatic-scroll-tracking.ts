import { useEffect } from 'react';
import { NativeEventEmitter, NativeModules, Platform } from 'react-native';

import { useScrollSenseData } from '@/hooks/use-scroll-sense-data';

type NativeEvent = {
  type: 'SESSION_START' | 'SESSION_END' | 'REEL_NEXT';
  app?: 'instagram' | 'youtube' | 'unknown';
};

export function useAutomaticScrollTracking() {
  const { startSession, nextReel, endSession } = useScrollSenseData();

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const native = NativeModules.ScrollSenseNative;
    if (!native) return;

    const emitter = new NativeEventEmitter(native);

    const subscription = emitter.addListener('ScrollSenseEvent', (event: NativeEvent) => {
      switch (event.type) {
        case 'SESSION_START':
          if (event.app === 'instagram' || event.app === 'youtube') {
            startSession(event.app);
          }
          break;
        case 'REEL_NEXT':
          nextReel();
          break;
        case 'SESSION_END':
          endSession();
          break;
      }
    });

    return () => {
      subscription.remove();
    };
  }, [startSession, nextReel, endSession]);
}

