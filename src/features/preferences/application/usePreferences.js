import { useState } from 'react';
import {
  arePreferencesEqual,
  createDefaultPreferences,
} from '../domain/preferencesConfig.js';
import { loadPreferences, savePreferences } from '../infrastructure/preferencesStorage.js';

export function usePreferences() {
  const [initialPreferences] = useState(loadPreferences);
  const [settings, setSettings] = useState(initialPreferences);
  const [savedSettings, setSavedSettings] = useState(initialPreferences);

  const hasUnsavedChanges = !arePreferencesEqual(settings, savedSettings);

  function update(group, key, value) {
    setSettings((current) => ({
      ...current,
      [group]: { ...current[group], [key]: value },
    }));
  }

  function save() {
    const didSave = savePreferences(settings);
    if (didSave) setSavedSettings(settings);
    return didSave;
  }

  function restoreDefaults() {
    setSettings(createDefaultPreferences());
  }

  return {
    settings,
    hasUnsavedChanges,
    update,
    save,
    restoreDefaults,
  };
}
