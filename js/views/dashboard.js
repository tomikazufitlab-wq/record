// ダッシュボードビュー

const DashboardView = {
  render() {
    const logs = WorkoutModel.getAll();
    const today = getTodayStr();
    const weekStart = getWeekStart(today);

    // 今週のトレーニング日数
    const thisWeekDays = new Set(logs.filter(l => l.date >= weekStart && l.date <= today).map(l => l.date));

    // 連続日数（ストリーク）
    let streak = 0;
    let checkDate = new Date(today + 'T00:00:00');
    const allDays = new Set(logs.map(l => l.date));
    while (true) {
      const ds = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, '0')}-${String(checkDate.getDate()).padStart(2, '0')}`;
      if (allDays.has(ds)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else break;
    }

    // 種目別最高重量
    const maxByExercise = {};
    logs.forEach(l => {
      const max = calcMaxWeight(l.sets);
      if (!maxByExercise[l.exerciseName] || maxByExercise[l.exerciseName] < max) {
        maxByExercise[l.exerciseName] = max;
      }
    });
    const top5 = Object.entries(maxByExercise)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    // 直近5件
    const recent = logs.slice(0, 5);

    document.getElementById('content').innerHTML = `
      <div class="dashboard">
        <div class="stats-row">
          <div class="stat-card">
            <div class="stat-value">${thisWeekDays.size}</div>
            <div class="stat-label">今週のトレーニング日数</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${streak}</div>
            <div class="stat-label">連続トレーニング日数</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${logs.length}</div>
            <div class="stat-label">総記録数</div>
          </div>
        </div>

        <div class="section">
          <h2 class="section-title">直近の記録</h2>
          ${recent.length === 0
            ? '<p class="empty-msg">まだ記録がありません。「記録追加」から最初のトレーニングを記録しましょう！</p>'
            : recent.map(l => `
              <div class="log-card">
                <div class="log-card__header">
                  <span class="log-card__date">${formatDate(l.date)}</span>
                  <span class="badge badge--${l.category}">${escapeHtml(l.category)}</span>
                  <span class="log-card__name">${escapeHtml(l.exerciseName)}</span>
                </div>
                <div class="log-card__sets">
                  ${l.sets.map(s => `<span class="set-chip">${s.weight}kg × ${s.reps}回</span>`).join('')}
                </div>
              </div>
            `).join('')
          }
        </div>

        <div class="section">
          <h2 class="section-title">種目別最高重量 TOP5</h2>
          ${top5.length === 0
            ? '<p class="empty-msg">記録がありません</p>'
            : `<table class="data-table">
                <thead><tr><th>種目</th><th>最高重量</th></tr></thead>
                <tbody>
                  ${top5.map(([name, w]) => `<tr><td>${escapeHtml(name)}</td><td>${w} kg</td></tr>`).join('')}
                </tbody>
              </table>`
          }
        </div>
      </div>
    `;
  },
};
