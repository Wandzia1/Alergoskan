import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { AllergenId } from '../domain/allergens';
import type { HistoryEntry } from '../domain/types';
import { LocalRepository } from '../storage/storage';

interface AppState {
  ready: boolean;
  profile: AllergenId[];
  history: HistoryEntry[];
  onboarded: boolean;
  completeOnboarding: () => void;
  toggleAllergen: (id: AllergenId) => void;
  addHistoryEntry: (entry: HistoryEntry) => void;
  clearHistory: () => void;
  resetAll: () => Promise<void>;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({
  children,
  repository,
}: {
  children: React.ReactNode;
  repository?: LocalRepository;
}) {
  const repo = useMemo(() => repository ?? new LocalRepository(), [repository]);
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<AllergenId[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [onboarded, setOnboarded] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([repo.loadProfile(), repo.loadHistory(), repo.loadOnboarded()]).then(([p, h, o]) => {
      if (!active) return;
      setProfile(p);
      setHistory(h);
      setOnboarded(o);
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, [repo]);

  const toggleAllergen = useCallback(
    (id: AllergenId) => {
      setProfile((current) => {
        const next = current.includes(id) ? current.filter((a) => a !== id) : [...current, id];
        void repo.saveProfile(next);
        return next;
      });
    },
    [repo],
  );

  const addHistoryEntry = useCallback(
    (entry: HistoryEntry) => {
      void repo.addToHistory(entry).then(setHistory);
    },
    [repo],
  );

  const completeOnboarding = useCallback(() => {
    setOnboarded(true);
    void repo.saveOnboarded();
  }, [repo]);

  const clearHistory = useCallback(() => {
    void repo.clearHistory().then(() => setHistory([]));
  }, [repo]);

  const resetAll = useCallback(async () => {
    await repo.resetAll();
    setProfile([]);
    setHistory([]);
    setOnboarded(false);
  }, [repo]);

  const value = useMemo(
    () => ({ ready, profile, history, onboarded, completeOnboarding, toggleAllergen, addHistoryEntry, clearHistory, resetAll }),
    [ready, profile, history, onboarded, completeOnboarding, toggleAllergen, addHistoryEntry, clearHistory, resetAll],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp musi być użyty wewnątrz AppProvider');
  }
  return ctx;
}
