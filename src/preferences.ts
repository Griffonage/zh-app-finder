import { LocalStorage } from "@raycast/api";
import { readOptions, Options } from "./settings";
const key = "zhapp-settings-v2";
export const lastScan = "zhapp-last-scan-v2";
export async function preferences() {
  return readOptions(await LocalStorage.getItem<string>(key));
}
export async function savePreferences(options: Options) {
  await LocalStorage.setItem(key, JSON.stringify(options));
}
