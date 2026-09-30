import { DEFAULT_SETTINGS, mergeSettings, type Settings } from "../core/config";

export interface StorageArea {
  get(defaults: Record<string, unknown>): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
}

export async function loadSettings(
  area: StorageArea = browser.storage.local,
): Promise<Settings> {
  return mergeSettings(await area.get({ ...DEFAULT_SETTINGS }));
}

export async function saveSettings(
  settings: Settings,
  area: StorageArea = browser.storage.local,
): Promise<void> {
  await area.set({ ...settings });
}
