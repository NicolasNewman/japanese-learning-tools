import { LazyStore } from "@tauri-apps/plugin-store";

const STORE_KEY = "settings";
export const settingsStore = new LazyStore(STORE_KEY);