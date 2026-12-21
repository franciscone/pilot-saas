export const DEFAULT_PREFERENCES = Object.freeze({
  general: Object.freeze({
    language: 'pt-BR',
    timezone: 'America/Sao_Paulo',
    currency: 'BRL',
    dateFormat: 'DD/MM/YYYY',
  }),
  reconciliation: Object.freeze({
    automaticMatching: true,
    tolerance: '0,05',
    settlementWindow: '2',
    partialNeedsReview: true,
    retryOnNextSync: true,
  }),
  notifications: Object.freeze({
    exception: true,
    syncFailure: true,
    dailySummary: false,
    reviewedItems: false,
  }),
});

export const PREFERENCE_GROUPS = Object.freeze([
  { id: 'general', title: 'Geral', description: 'Idioma, região e formatos de exibição.' },
  { id: 'reconciliation', title: 'Conciliação', description: 'Critérios padrão para identificar e acompanhar correspondências.' },
  { id: 'notifications', title: 'Notificações', description: 'Eventos operacionais que merecem sua atenção.' },
]);

export function createDefaultPreferences() {
  return Object.fromEntries(
    Object.entries(DEFAULT_PREFERENCES).map(([group, values]) => [group, { ...values }]),
  );
}

export function mergePreferences(savedPreferences) {
  if (!savedPreferences || typeof savedPreferences !== 'object') {
    return createDefaultPreferences();
  }

  return Object.fromEntries(
    Object.entries(DEFAULT_PREFERENCES).map(([group, defaults]) => {
      const savedGroup = savedPreferences[group];
      const mergedGroup = Object.fromEntries(
        Object.entries(defaults).map(([key, defaultValue]) => {
          const savedValue = savedGroup?.[key];
          return [key, typeof savedValue === typeof defaultValue ? savedValue : defaultValue];
        }),
      );
      return [group, mergedGroup];
    }),
  );
}

export function arePreferencesEqual(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}
