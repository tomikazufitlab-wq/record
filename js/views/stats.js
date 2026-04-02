// 統計ビュー

const StatsView = {
  render() {
    const exercises = [...new Set(WorkoutModel.getAll().map(l => l.exerciseName))].sort();

    document.getElementById('content').innerHTML = `
      <div class="stats-container">
        <h2 class="page-title">統計</h2>

        <div class="section">
          <h3 class="section-title">週別トレーニング頻度（直近12週）</h3>
          <div id="weekly-chart"></div>
        </div>

        <div class="section">
          <h3 class="section-title">種目別 最高重量推移</h3>
          <div class="form-group">
            <select id="stats-exercise">
              <option value="">種目を選択</option>
              ${exercises.map(n => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join('')}
            </select>
          </div>
          <div id="exercise-chart"></div>
        </div>

        <div class="section">
          <h3 class="section-title">種目別サマリー</h3>
          <div id="summary-table"></div>
        </div>

        <div class="section">
          <h3 class="section-title">データ管理</h3>
          <div class="data-actions">
            <button class="btn btn--secondary" id="export-btn">JSONエクスポート</button>
            <label class="btn btn--secondary" for="import-file">JSONインポート</label>
            <input type="file" id="import-file" accept=".json" style="display:none">
          </div>
        </div>
      </div>
    `;

    this._renderWeeklyChart();
    this._renderSummaryTable();
    this._attachEvents();
  },

  _renderWeeklyChart() {
    const data = WorkoutModel.getWeeklyCount(12);
    const max = Math.max(...data.map(d => d.count), 1);
    const W = 600, H = 140, pad = 40;
    const barW = Math.floor((W - pad * 2) / data.length) - 4;

    const bars = data.map((d, i) => {
      const x = pad + i * ((W - pad * 2) / data.length);
      const barH = Math.round((d.count / max) * (H - 30));
      const y = H - barH - 20;
      const label = formatDateShort(d.weekStart);
      return `
        <rect x="${x}" y="${y}" width="${barW}" height="${barH}" fill="var(--color-primary)" rx="3"/>
        <text x="${x + barW / 2}" y="${y - 4}" text-anchor="middle" font-size="11" fill="var(--color-text)">${d.count > 0 ? d.count : ''}</text>
        <text x="${x + barW / 2}" y="${H - 4}" text-anchor="middle" font-size="10" fill="var(--color-text-muted)">${label}</text>
      `;
    }).join('');

    document.getElementById('weekly-chart').innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" class="chart-svg">
        ${bars}
      </svg>
    `;
  },

  _renderExerciseChart(exerciseName) {
    const logs = WorkoutModel.getByExercise(exerciseName).reverse();
    const container = document.getElementById('exercise-chart');
    if (logs.length === 0) {
      container.innerHTML = '<p class="empty-msg">記録がありません</p>';
      return;
    }

    const points = logs.map(l => ({
      date: l.date,
      maxW: calcMaxWeight(l.sets),
      best1RM: calcBestSet1RM(l.sets),
    }));

    const W = 600, H = 160, pad = 50;
    const minW = Math.min(...points.map(p => p.maxW));
    const maxW = Math.max(...points.map(p => p.maxW));
    const range = maxW - minW || 1;
    const n = points.length;

    const coords = points.map((p, i) => {
      const x = pad + (i / Math.max(n - 1, 1)) * (W - pad * 2);
      const y = pad + (1 - (p.maxW - minW) / range) * (H - pad * 2);
      return { x, y, ...p };
    });

    const polyline = coords.map(c => `${c.x},${c.y}`).join(' ');

    const dots = coords.map(c => `
      <circle cx="${c.x}" cy="${c.y}" r="4" fill="var(--color-primary)"/>
      <title>${formatDate(c.date)}: ${c.maxW}kg</title>
    `).join('');

    const labels = coords.filter((_, i) => i === 0 || i === n - 1 || n <= 8).map(c => `
      <text x="${c.x}" y="${H - 5}" text-anchor="middle" font-size="10" fill="var(--color-text-muted)">${formatDateShort(c.date)}</text>
      <text x="${c.x}" y="${c.y - 8}" text-anchor="middle" font-size="10" fill="var(--color-text)">${c.maxW}</text>
    `).join('');

    container.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" class="chart-svg">
        <polyline points="${polyline}" fill="none" stroke="var(--color-primary)" stroke-width="2"/>
        ${dots}
        ${labels}
      </svg>
    `;
  },

  _renderSummaryTable() {
    const logs = WorkoutModel.getAll();
    const summary = {};
    logs.forEach(l => {
      if (!summary[l.exerciseName]) {
        summary[l.exerciseName] = { category: l.category, maxW: 0, best1RM: 0, totalSets: 0, totalVolume: 0 };
      }
      const s = summary[l.exerciseName];
      s.maxW = Math.max(s.maxW, calcMaxWeight(l.sets));
      s.best1RM = Math.max(s.best1RM, calcBestSet1RM(l.sets));
      s.totalSets += l.sets.length;
      s.totalVolume += calcVolume(l.sets);
    });

    const rows = Object.entries(summary).sort((a, b) => b[1].maxW - a[1].maxW);

    document.getElementById('summary-table').innerHTML = rows.length === 0
      ? '<p class="empty-msg">記録がありません</p>'
      : `<table class="data-table">
          <thead>
            <tr>
              <th>種目</th>
              <th>カテゴリ</th>
              <th>最高重量</th>
              <th>推定1RM</th>
              <th>総セット数</th>
              <th>総ボリューム</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(([name, s]) => `
              <tr>
                <td>${escapeHtml(name)}</td>
                <td><span class="badge badge--${s.category}">${escapeHtml(s.category)}</span></td>
                <td>${s.maxW} kg</td>
                <td>${s.best1RM} kg</td>
                <td>${s.totalSets}</td>
                <td>${s.totalVolume.toLocaleString()} kg</td>
              </tr>
            `).join('')}
          </tbody>
        </table>`;
  },

  _attachEvents() {
    document.getElementById('stats-exercise').addEventListener('change', (e) => {
      if (e.target.value) this._renderExerciseChart(e.target.value);
      else document.getElementById('exercise-chart').innerHTML = '';
    });

    document.getElementById('export-btn').addEventListener('click', () => {
      const data = Storage.exportAll();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = getTodayStr().replace(/-/g, '');
      a.href = url;
      a.download = `training_backup_${dateStr}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('エクスポートしました');
    });

    document.getElementById('import-file').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result);
          const result = Storage.importAll(data);
          showToast(`インポート完了: 記録 ${result.logsAdded}件、種目 ${result.exercisesAdded}件 追加`);
          this.render();
        } catch (err) {
          showToast(err.message || 'インポートに失敗しました', 'error');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });
  },
};
