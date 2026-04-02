// localStorage 読み書き抽象化

const KEYS = {
  LOGS: 'training_logs',
  EXERCISES: 'training_exercises',
  SETTINGS: 'training_settings',
};

const Storage = {
  getLogs() {
    try {
      return JSON.parse(localStorage.getItem(KEYS.LOGS) || '[]');
    } catch { return []; }
  },

  saveLogs(logs) {
    try {
      localStorage.setItem(KEYS.LOGS, JSON.stringify(logs));
      return true;
    } catch (e) {
      if (e.name === 'QuotaExceededError') {
        showToast('保存容量が上限に達しました。データをエクスポートして古いデータを削除してください。', 'error');
      }
      return false;
    }
  },

  getExercises() {
    try {
      return JSON.parse(localStorage.getItem(KEYS.EXERCISES) || '[]');
    } catch { return []; }
  },

  saveExercises(exercises) {
    try {
      localStorage.setItem(KEYS.EXERCISES, JSON.stringify(exercises));
      return true;
    } catch { return false; }
  },

  getSettings() {
    try {
      return JSON.parse(localStorage.getItem(KEYS.SETTINGS) || '{"unit":"kg"}');
    } catch { return { unit: 'kg' }; }
  },

  saveSettings(settings) {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  },

  exportAll() {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      logs: this.getLogs(),
      exercises: this.getExercises(),
    };
  },

  importAll(data) {
    if (!data || data.version !== 1 || !Array.isArray(data.logs) || !Array.isArray(data.exercises)) {
      throw new Error('不正なバックアップファイルです');
    }
    const existingLogs = this.getLogs();
    const existingExercises = this.getExercises();

    const existingLogIds = new Set(existingLogs.map(l => l.id));
    const newLogs = data.logs.filter(l => !existingLogIds.has(l.id));

    const existingExIds = new Set(existingExercises.map(e => e.id));
    const newExercises = data.exercises.filter(e => !existingExIds.has(e.id));

    this.saveLogs([...existingLogs, ...newLogs]);
    this.saveExercises([...existingExercises, ...newExercises]);

    return { logsAdded: newLogs.length, exercisesAdded: newExercises.length };
  },
};
