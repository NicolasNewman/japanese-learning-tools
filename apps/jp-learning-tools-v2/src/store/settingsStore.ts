import GenericStore from "../lib/genericStore";

interface SettingStore {
    debugMode: boolean;
}
const settingsStore = new GenericStore<SettingStore>("settings");
export default settingsStore;