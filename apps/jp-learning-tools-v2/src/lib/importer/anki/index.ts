import AnkiConnectClient from "../../anki";
import type {
  AnkiMetadata,
  KanjiBankData,
  Level,
} from "@nicolasnewman/kanji-bank-types";
import type { AnkiSettingsStore } from "./store";
import type { Importer } from "..";

export default class AnkiImporter implements Importer<AnkiMetadata> {
  private models: NonNullable<AnkiSettingsStore["syncedModels"]>;
  private deckNames: string[];
  version = 1;

  constructor(
    models: NonNullable<AnkiSettingsStore["syncedModels"]>,
    deckNames: string[],
  ) {
    this.models = models;
    this.deckNames = deckNames;
  }

  async load(): Promise<KanjiBankData<AnkiMetadata>> {
    const cards = await AnkiConnectClient.getCards(this.models, this.deckNames);

    return Object.fromEntries(
      Object.entries(cards).map(([kanji, data]) => [
        kanji,
        {
          ...data,
          level: this.serviceLevelToStage(data.metadata.stats),
        },
      ]),
    );
  }

  serviceLevelToStage(stats: AnkiMetadata["stats"]): Level {
    if (stats.reps === 0) {
      return "Apprentice";
    }
    if (stats.interval < 21) {
      return "Guru";
    }
    if (stats.interval < 111) {
      return "Master";
    }
    if (stats.interval < 365) {
      return "Enlightened";
    }
    return "Burned";
  }
}
