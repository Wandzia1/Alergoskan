import type { HistoryEntry } from '../../src/domain/types';
import { HISTORY_LIMIT, LocalRepository, MemoryStore, STORAGE_KEYS } from '../../src/storage/storage';

function entry(code: string, minute = 0): HistoryEntry {
  return { code, name: `Produkt ${code}`, status: 'safe', scannedAt: new Date(2026, 10, 20, 12, minute).toISOString() };
}

describe('LocalRepository – profil', () => {
  it('zwraca pusty profil przy pierwszym uruchomieniu', async () => {
    expect(await new LocalRepository(new MemoryStore()).loadProfile()).toEqual([]);
  });

  it('zapisuje i odczytuje profil, usuwając duplikaty', async () => {
    const repo = new LocalRepository(new MemoryStore());
    await repo.saveProfile(['milk', 'gluten', 'milk']);
    expect(await repo.loadProfile()).toEqual(['milk', 'gluten']);
  });

  it('odfiltrowuje nieznane identyfikatory i odporny jest na uszkodzone dane', async () => {
    const store = new MemoryStore();
    const repo = new LocalRepository(store);
    await store.setItem(STORAGE_KEYS.profile, JSON.stringify(['milk', 'chocolate', 42]));
    expect(await repo.loadProfile()).toEqual(['milk']);
    await store.setItem(STORAGE_KEYS.profile, '{to nie jest json');
    expect(await repo.loadProfile()).toEqual([]);
    await store.setItem(STORAGE_KEYS.profile, '{"a":1}');
    expect(await repo.loadProfile()).toEqual([]);
  });
});

describe('LocalRepository – historia', () => {
  it('dodaje najnowszy wpis na początek listy', async () => {
    const repo = new LocalRepository(new MemoryStore());
    await repo.addToHistory(entry('1'));
    const history = await repo.addToHistory(entry('2'));
    expect(history.map((e) => e.code)).toEqual(['2', '1']);
  });

  it('ponowny skan tego samego produktu przenosi go na początek bez duplikatu', async () => {
    const repo = new LocalRepository(new MemoryStore());
    await repo.addToHistory(entry('1'));
    await repo.addToHistory(entry('2'));
    const history = await repo.addToHistory(entry('1', 5));
    expect(history.map((e) => e.code)).toEqual(['1', '2']);
  });

  it(`ogranicza historię do ${HISTORY_LIMIT} wpisów`, async () => {
    const repo = new LocalRepository(new MemoryStore());
    for (let i = 0; i < HISTORY_LIMIT + 5; i++) {
      await repo.addToHistory(entry(String(i)));
    }
    const history = await repo.loadHistory();
    expect(history).toHaveLength(HISTORY_LIMIT);
    expect(history[0].code).toBe(String(HISTORY_LIMIT + 4));
  });

  it('czyści historię', async () => {
    const repo = new LocalRepository(new MemoryStore());
    await repo.addToHistory(entry('1'));
    await repo.clearHistory();
    expect(await repo.loadHistory()).toEqual([]);
  });

  it('zwraca pustą historię przy uszkodzonych danych', async () => {
    const store = new MemoryStore();
    await store.setItem(STORAGE_KEYS.history, 'xx');
    expect(await new LocalRepository(store).loadHistory()).toEqual([]);
  });

  it('domyślnie korzysta z AsyncStorage', async () => {
    const repo = new LocalRepository();
    await repo.saveProfile(['eggs']);
    expect(await repo.loadProfile()).toEqual(['eggs']);
  });
});

describe('LocalRepository – ekran powitalny', () => {
  it('domyślnie ekran powitalny nie jest ukończony', async () => {
    expect(await new LocalRepository(new MemoryStore()).loadOnboarded()).toBe(false);
  });

  it('zapamiętuje ukończenie ekranu powitalnego', async () => {
    const store = new MemoryStore();
    await new LocalRepository(store).saveOnboarded();
    expect(await new LocalRepository(store).loadOnboarded()).toBe(true);
    expect(await store.getItem(STORAGE_KEYS.onboarded)).toBe('true');
  });
});

describe('LocalRepository – usunięcie wszystkich danych', () => {
  it('usuwa profil, historię i flagę ekranu powitalnego', async () => {
    const store = new MemoryStore();
    const repo = new LocalRepository(store);
    await repo.saveProfile(['milk']);
    await repo.addToHistory(entry('1'));
    await repo.saveOnboarded();
    await repo.resetAll();
    expect(await repo.loadProfile()).toEqual([]);
    expect(await repo.loadHistory()).toEqual([]);
    expect(await repo.loadOnboarded()).toBe(false);
  });
});
