import GenericStore from "../../genericStore";

export type WaniKaniSettingsStore = {
  apiKey: string;
  lastSync: Date | null;
};

export const waniKaniSettingsStore =
  new GenericStore<WaniKaniSettingsStore>("wanikani-settings");
