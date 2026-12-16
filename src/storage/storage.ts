import AsyncStorage from '@react-native-async-storage/async-storage';
import { isAllergenId, type AllergenId } from '../domain/allergens';
import type { HistoryEntry } from '../domain/types';

/** Minimalny interfejs magazynu klucz–wartość; ułatwia podmianę w testach. */
export interface KeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export const STORAGE_KEYS = {
  profile: 'alergoskan:profile:v1',
  history: 'alergoskan:history:v1',
  onboarded: 'alergoskan:onboarded:v1',
} as const;

export const HISTORY_LIMIT = 50;

/**
 * Repozytorium danych lokalnych. Wszystkie dane (profil alergii i historia)
 * przechowywane są wyłącznie na urządzeniu użytkownika.
 */
export class LocalRepository {
  constructor(private readonly store: KeyValueStore = AsyncStorage) {}

  async loadProfile(): Promise<AllergenId[]> {
    const raw = await this.store.getItem(STORAGE_KEYS.profile);
    if (!raw) return [];
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((v): v is AllergenId => typeof v === 'string' && isAllergenId(v));
    } catch {
      return [];
    }
  }

  async saveProfile(profile: AllergenId[]): Promise<void> {
    const unique = Array.from(new Set(profile));
    await this.store.setItem(STORAGE_KEYS.profile, JSON.stringify(unique));
  }

  async loadHistory(): Promise<HistoryEntry[]> {
    const raw = await this.store.getItem(STORAGE_KEYS.history);
    if (!raw) return [];
    try {
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as HistoryEntry[]) : [];
    } catch {
      return [];
    }
  }

  /**
   * Dodaje wpis na początek historii. Wcześniejszy wpis o tym samym kodzie
   * jest usuwany, a długość listy ograniczona do HISTORY_LIMIT.
   */
  async addToHistory(entry: HistoryEntry): Promise<HistoryEntry[]> {
    const current = await this.loadHistory();
    const next = [entry, ...current.filter((e) => e.code !== entry.code)].slice(0, HISTORY_LIMIT);
    await this.store.setItem(STORAGE_KEYS.history, JSON.stringify(next));
    return next;
  }

  /** Czy użytkownik przeszedł ekran powitalny (pierwsze uruchomienie). */
  async loadOnboarded(): Promise<boolean> {
    return (await this.store.getItem(STORAGE_KEYS.onboarded)) === 'true';
  }

  async saveOnboarded(): Promise<void> {
    await this.store.setItem(STORAGE_KEYS.onboarded, 'true');
  }

  /** Usuwa wszystkie dane aplikacji z urządzenia (profil, historię, ekran powitalny). */
  async resetAll(): Promise<void> {
    await Promise.all(Object.values(STORAGE_KEYS).map((key) => this.store.removeItem(key)));
  }

  async clearHistory(): Promise<void> {
    await this.store.removeItem(STORAGE_KEYS.history);
  }
}

/** Implementacja w pamięci – używana w testach jednostkowych. */
export class MemoryStore implements KeyValueStore {
  private readonly data = new Map<string, string>();
  async getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  async setItem(key: string, value: string) {
    this.data.set(key, value);
  }
  async removeItem(key: string) {
    this.data.delete(key);
  }
}
