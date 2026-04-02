// 記録一覧ビュー

const LogListView = {
  render() {
    const exercises = ExerciseModel.getAll();
    document.getElementById('content').innerHTML = `
      <div class="list-container">
        <div class="list-header">
          <h2 class="page-title">トレーニング履歴</h2>
          <button class="btn btn--primary btn--sm" id="add-new-btn">+ 新規記録</button>
        </div>

        <div class="filter-bar">
          <input type="date" id="filter-start" placeholder="開始日">
          <span>〜</span>
          <input type="date" id="filter-end" placeholder="終了日">
          <input type="text" id="filter-exercise" placeholder="種目名で検索" list="filter-exercise-list">
          <datalist id="filter-exercise-list">
            ${exercises.map(e => `<option value="${escapeHtml(e.name)}">`).join('')}
          </datalist>
          <select id="filter-category">
            <option value="">すべてのカテゴリ</option>
            ${ExerciseModel.getCategories().map(c => `<option value="${c}">${c}</option>`).join('')}
          </select>
          <button class="btn btn--secondary btn--sm" id="filter-clear-btn">クリア</button>
        </div>

        <div id="log-list"></div>
      </div>
    `;

    this._renderList();
    this._attachEvents();
  },

  _renderList(filter = {}) {
    const logs = WorkoutModel.filter(filter);
    const container = document.getElementById('log-list');

    if (logs.length === 0) {
      container.innerHTML = '<p class="empty-msg">該当する記録がありません</p>';
      return;
    }

    container.innerHTML = logs.map(l => {
      const volume = calcVolume(l.sets);
      const best1RM = calcBestSet1RM(l.sets);
      return `
        <div class="log-card" data-id="${l.id}">
          <div class="log-card__header">
            <span class="log-card__date">${formatDate(l.date)}</span>
            <span class="badge badge--${l.category}">${escapeHtml(l.category)}</span>
            <span class="log-card__name">${escapeHtml(l.exerciseName)}</span>
          </div>
          <div class="log-card__sets">
            ${l.sets.map((s, i) => `
              <span class="set-chip">Set${i + 1}: ${s.weight}kg × ${s.reps}回</span>
            `).join('')}
          </div>
          <div class="log-card__stats">
            <span>総ボリューム: <strong>${volume.toLocaleString()} kg</strong></span>
            <span>推定1RM: <strong>${best1RM} kg</strong></span>
          </div>
          ${l.memo ? `<div class="log-card__memo">${escapeHtml(l.memo)}</div>` : ''}
          <div class="log-card__actions">
            <button class="btn btn--secondary btn--sm edit-btn" data-id="${l.id}">編集</button>
            <button class="btn btn--danger btn--sm delete-btn" data-id="${l.id}">削除</button>
          </div>
        </div>
      `;
    }).join('');
  },

  _attachEvents() {
    document.getElementById('add-new-btn').addEventListener('click', () => {
      App.navigate('form');
    });

    const applyFilter = () => {
      this._renderList({
        startDate: document.getElementById('filter-start').value || undefined,
        endDate: document.getElementById('filter-end').value || undefined,
        exerciseName: document.getElementById('filter-exercise').value || undefined,
        category: document.getElementById('filter-category').value || undefined,
      });
    };

    ['filter-start', 'filter-end', 'filter-exercise', 'filter-category'].forEach(id => {
      document.getElementById(id).addEventListener('change', applyFilter);
    });
    document.getElementById('filter-exercise').addEventListener('input', applyFilter);

    document.getElementById('filter-clear-btn').addEventListener('click', () => {
      ['filter-start', 'filter-end', 'filter-exercise'].forEach(id => {
        document.getElementById(id).value = '';
      });
      document.getElementById('filter-category').value = '';
      this._renderList();
    });

    document.getElementById('log-list').addEventListener('click', (e) => {
      const editBtn = e.target.closest('.edit-btn');
      const deleteBtn = e.target.closest('.delete-btn');

      if (editBtn) {
        App.navigate('form', { logId: editBtn.dataset.id });
      }
      if (deleteBtn) {
        if (confirm('この記録を削除しますか？')) {
          WorkoutModel.delete(deleteBtn.dataset.id);
          showToast('記録を削除しました');
          this._renderList();
        }
      }
    });
  },
};
