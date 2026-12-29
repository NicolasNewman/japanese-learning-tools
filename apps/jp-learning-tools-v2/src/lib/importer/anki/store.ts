import GenericStore from "../../genericStore";

export type AnkiSettingsStore = {
  lastSync: Date | null;
  syncedModels: Record<string, { kanji: string; meaning: string }> | null;
  syncedDecks: string[] | null;
};

export const ankiSettingsStore = new GenericStore<AnkiSettingsStore>("anki-settings");
