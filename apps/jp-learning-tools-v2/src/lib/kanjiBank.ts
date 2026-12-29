import { load, type Store } from "@tauri-apps/plugin-store";
import type {
  KanjiBankData,
  KanjiBankEntry,
} from "@nicolasnewman/kanji-bank-types";

export default class KanjiBank {
  private static instance: Store | null = null;
  public static readonly STORE_NAME = "kanji-bank.json";

  public static async setKanji<T>(
    kanji: string,
    data: KanjiBankEntry<T>,
  ): Promise<void> {
    const store = await KanjiBank.getInstance();
    await store.set(kanji, data);
  }

  public static async batchKanji<T>(
    kanjiData: KanjiBankData<T>,
  ): Promise<KanjiBankData<T>> {
    const store = await KanjiBank.getInstance();
    const storedKanji = (await store.entries<KanjiBankEntry<T>>()).reduce(
      (prev, [key, value]) => {
        prev[key] = value;
        return prev;
      },
      {} as KanjiBankData<T>,
    );
    const changelog: KanjiBankData<T> = {};
    const updatePromises: Promise<void>[] = [];

    for (const [kanji, data] of Object.entries(kanjiData)) {
      const storedVersion = storedKanji[kanji];
      if (
        !storedVersion ||
        (storedVersion.source === data.source &&
          storedVersion.level < data.level) ||
        (storedVersion.source !== "wanikani" && data.source === "wanikani")
      ) {
        changelog[kanji] = data;
        updatePromises.push(KanjiBank.setKanji(kanji, data));
        storedKanji[kanji] = data;
      }
    }

    await Promise.all(updatePromises);
    await store.save();
    return changelog;
  }

  public static async getAll<T>(): Promise<[string, KanjiBankEntry<T>][]> {
    const store = await KanjiBank.getInstance();
    return store.entries<KanjiBankEntry<T>>();
  }

  private static async getInstance(): Promise<Store> {
    if (!KanjiBank.instance) {
      KanjiBank.instance = await load(KanjiBank.STORE_NAME);
    }
    return KanjiBank.instance;
  }
}
