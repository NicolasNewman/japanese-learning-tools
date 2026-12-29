import type {
  AnkiMetadata,
  KanjiBankData,
  Level,
  WaniKaniMetadata,
} from "@nicolasnewman/kanji-bank-types";
import type { AnkiSettingsStore } from "./anki/store";

export type SaveState = "IDLE" | "SAVING" | "SAVED";
export type SourceMetadata = WaniKaniMetadata | AnkiMetadata;

export interface Importer<T> {
  version: number;
  load(): Promise<KanjiBankData<T>>;
  serviceLevelToStage(level: number | AnkiMetadata["stats"]): Level;
}

export const kanjiImporter = {
  wanikani: async (apiKey: string) =>
    new (await import("./wanikani")).default(apiKey),
  anki: async (
    models: NonNullable<AnkiSettingsStore["syncedModels"]>,
    deckNames: string[],
  ) => new (await import("./anki")).default(models, deckNames),
};
