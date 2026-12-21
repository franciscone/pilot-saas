import { mergePreferences } from '../domain/preferencesConfig.js';

const STORAGE_KEY = 'concilia.preferences.v1';

export function loadPreferences() {
  if (typeof window === 'undefined') return mergePreferences(null);
  try {
    const rawValue = window.localStorage.getItem(STORAGE_KEY);
    return rawValue ? mergePreferences(JSON.parse(rawValue)) : mergePreferences(null);
  } catch {
    return mergePreferences(null);
  }
}

export function savePreferences(preferences) {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    return true;
  } catch {
    return false;
  }
}
