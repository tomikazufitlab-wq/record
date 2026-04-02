// WorkoutLog CRUD

const WorkoutModel = {
  getAll() {
    return Storage.getLogs().sort((a, b) => b.date.localeCompare(a.date));
  },

  getById(id) {
    return Storage.getLogs().find(l => l.id === id);
  },

  save(data) {
    const logs = Storage.getLogs();
    const now = new Date().toISOString();
    if (data.id) {
      const idx = logs.findIndex(l => l.id === data.id);
      if (idx >= 0) {
        logs[idx] = { ...data, updatedAt: now };
      }
    } else {
      logs.push({ ...data, id: generateId(), createdAt: now, updatedAt: now });
    }
    return Storage.saveLogs(logs);
  },

  delete(id) {
    const logs = Storage.getLogs().filter(l => l.id !== id);
    return Storage.saveLogs(logs);
  },

  getByExercise(exerciseName) {
    return this.getAll().filter(l => l.exerciseName === exerciseName);
  },

  getLastByExercise(exerciseName) {
    const logs = this.getByExercise(exerciseName);
    return logs.length > 0 ? logs[0] : null;
  },

  filter({ startDate, endDate, exerciseName, category } = {}) {
    return this.getAll().filter(l => {
      if (startDate && l.date < startDate) return false;
      if (endDate && l.date > endDate) return false;
      if (exerciseName && !l.exerciseName.includes(exerciseName)) return false;
      if (category && l.category !== category) return false;
      return true;
    });
  },

  getWeeklyCount(weeksBack = 12) {
    const logs = Storage.getLogs();
    const result = [];
    const today = getTodayStr();
    for (let i = weeksBack - 1; i >= 0; i--) {
      const d = new Date(today + 'T00:00:00');
      d.setDate(d.getDate() - i * 7);
      const weekStart = getWeekStart(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
      const weekEnd = new Date(weekStart + 'T00:00:00');
      weekEnd.setDate(weekEnd.getDate() + 6);
      const weekEndStr = `${weekEnd.getFullYear()}-${String(weekEnd.getMonth() + 1).padStart(2, '0')}-${String(weekEnd.getDate()).padStart(2, '0')}`;
      const days = new Set(logs.filter(l => l.date >= weekStart && l.date <= weekEndStr).map(l => l.date));
      result.push({ weekStart, count: days.size });
    }
    return result;
  },
};
