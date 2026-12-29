import { LazyStore } from "@tauri-apps/plugin-store";

const usedStoreKeys: string[] = [];
export default class GenericStore<T extends Record<string, any>> {
  private store: LazyStore;

  constructor(storeKey: string) {
    if (usedStoreKeys.includes(storeKey)) {
      throw new Error(`The store key "${storeKey}" is already in use and cannot be used.`);
    }
    usedStoreKeys.push(storeKey);
    this.store = new LazyStore(storeKey);
  }

  async get<K extends Extract<keyof T, string>>(key: K) {
    return this.store.get(key) as Promise<T[K]>;
  }

  async set<K extends Extract<keyof T, string>>(key: K, value: T[K]) {
    await this.store.set(key, value);
    await this.store.save();
  }

  async save() {
    await this.store.save();
  }
}
