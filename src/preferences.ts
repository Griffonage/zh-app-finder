import { getPreferenceValues, LocalStorage } from "@raycast/api";
import {
  readOptions,
  nativeOptions,
  NativeSettings,
  Options,
} from "./settings";
const key = "zhapp-settings-v2";
export const lastScan = "zhapp-last-scan-v2";
export function backgroundRecognitionEnabled() {
  return getPreferenceValues<NativeSettings>().recognizeNew ?? true;
}
export async function preferences() {
  const raw = await LocalStorage.getItem<string>(key);
  const effective = nativeOptions(
    getPreferenceValues<NativeSettings>(),
    readOptions(raw),
  );
  if (JSON.stringify(effective) !== raw) await savePreferences(effective);
  return effective;
}
export async function savePreferences(options: Options) {
  await LocalStorage.setItem(key, JSON.stringify(options));
}
