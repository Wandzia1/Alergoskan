import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from '../src/state/AppContext';
import type { LocalRepository } from '../src/storage/storage';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

/** Opakowanie ekranów w testach: marginesy iPhone'a + stan aplikacji. */
export function TestProviders({ repository, children }: { repository: LocalRepository; children: React.ReactNode }) {
  return (
    <SafeAreaProvider initialMetrics={metrics}>
      <AppProvider repository={repository}>{children}</AppProvider>
    </SafeAreaProvider>
  );
}
