import { containsKanji } from "@nicolasnewman/kanji-bank-types";
import type {
  AnkiKanjiBankData,
  WaniKaniKanjiBankData,
} from "@nicolasnewman/kanji-bank-types";

const deck: AnkiKanjiBankData[string]["metadata"]["deckName"] = "Japanese";
const level: WaniKaniKanjiBankData[string]["metadata"]["level"] = "1";

export { containsKanji, deck, level };
