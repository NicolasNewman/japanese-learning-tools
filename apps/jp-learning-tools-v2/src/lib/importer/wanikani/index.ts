import {
  isAssignmentCollection,
  isSubjectCollection,
} from "@bachman-dev/wanikani-api-types";
import type {
  Level,
  WaniKaniKanjiBankData,
  WaniKaniMetadata,
} from "@nicolasnewman/kanji-bank-types";
import type { Importer } from "..";

export default class WaniKaniImporter implements Importer<WaniKaniMetadata> {
  private headers: Record<string, string>;
  version = 1;

  constructor(apiKey: string) {
    this.headers = {
      "Wanikani-Revision": "20170710",
      Authorization: `Bearer ${apiKey}`,
    };
  }

  serviceLevelToStage(level: number): Level {
    if (level <= 4) return "Apprentice";
    if (level <= 6) return "Guru";
    if (level <= 7) return "Master";
    if (level <= 8) return "Enlightened";
    return "Burned";
  }

  async load(): Promise<WaniKaniKanjiBankData> {
    let kanjiBankData: WaniKaniKanjiBankData = {};
    let assignmentUrl: string | null =
      "https://api.wanikani.com/v2/assignments?started=true&subject_types=kanji,vocabulary";

    while (assignmentUrl) {
      const assignmentsResp = await fetch(assignmentUrl, {
        method: "GET",
        headers: this.headers,
      });
      if (!assignmentsResp.ok) {
        throw new Error(
          `Failed to fetch assignments from WaniKani API: ${assignmentsResp.status} ${assignmentsResp.statusText}`,
        );
      }

      const assignments = await assignmentsResp.json();
      if (!isAssignmentCollection(assignments)) {
        throw new Error("Failed to fetch assignments from WaniKani API");
      }

      const subjectIds = assignments.data.map(({ data }) => data.subject_id);
      if (subjectIds.length === 0) {
        assignmentUrl = assignments.pages.next_url || null;
        continue;
      }

      const assignmentToSrsStage = assignments.data.reduce(
        (prev, { data }) => {
          prev[data.subject_id] = this.serviceLevelToStage(data.srs_stage);
          return prev;
        },
        {} as Record<number, Level>,
      );

      const subjectsResp = await fetch(
        `https://api.wanikani.com/v2/subjects?ids=${subjectIds.join(",")}`,
        {
          method: "GET",
          headers: this.headers,
        },
      );
      if (!subjectsResp.ok) {
        throw new Error(
          `Failed to fetch subjects from WaniKani API: ${subjectsResp.status} ${subjectsResp.statusText}`,
        );
      }

      const subjects = await subjectsResp.json();
      if (!isSubjectCollection(subjects)) {
        throw new Error("Failed to fetch subjects from WaniKani API");
      }

      kanjiBankData = subjects.data.reduce(
        (prev, { data, object, id }) => {
          if (
            object === "kanji" ||
            (object === "vocabulary" && !prev[data.characters])
          ) {
            prev[data.characters] = {
              level: assignmentToSrsStage[id],
              source: "wanikani",
              type: object,
              meaning: data.meanings.map((meaning) => meaning.meaning).join(", "),
              metadata: {
                url: data.document_url,
                level: data.level.toString(),
              },
            };
            if (object === "kanji") {
              prev[data.characters].metadata.kanjiData = {
                onyomiReadings: data.readings
                  .filter((reading) => reading.type === "onyomi")
                  .map((reading) => reading.reading),
                kunyomiReadings: data.readings
                  .filter((reading) => reading.type === "kunyomi")
                  .map((reading) => reading.reading),
                nanoriReadings: data.readings
                  .filter((reading) => reading.type === "nanori")
                  .map((reading) => reading.reading),
              };
            } else {
              prev[data.characters].metadata.vocabularyData = {
                partsOfSpeech: data.parts_of_speech,
                readings: [...data.readings].sort((a, b) =>
                  Number(b.primary) - Number(a.primary),
                ),
              };
            }
          }
          return prev;
        },
        kanjiBankData,
      );
      assignmentUrl = assignments.pages.next_url || null;
    }

    return kanjiBankData;
  }
}
