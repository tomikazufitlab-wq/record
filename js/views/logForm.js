// 記録追加・編集フォームビュー

const LogFormView = {
  date: '',
  exerciseBlocks: [], // [{ blockId, exerciseName, category, sets, memo, editingLogId }]
  _blockCounter: 0,

  render(logId = null) {
    const today = getTodayStr();
    this.date = today;
    this._blockCounter = 0;

    if (logId) {
      // 編集: 該当1種目のみ
      const log = WorkoutModel.getById(logId);
      this.date = log ? log.date : today;
      this.exerciseBlocks = log
        ? [{ blockId: this._newBlockId(), exerciseName: log.exerciseName, category: log.category, sets: log.sets.map(s => ({ ...s })), memo: log.memo || '', editingLogId: log.id }]
        : [];
    } else {
      // 新規: 空の種目ブロック1つ
      this.exerciseBlocks = [this._emptyBlock()];
    }

    this._renderPage(logId);
  },

  _newBlockId() {
    return `block-${++this._blockCounter}`;
  },

  _emptyBlock() {
    return {
      blockId: this._newBlockId(),
      exerciseName: '',
      category: '胸',
      sets: [{ setNumber: 1, weight: '', reps: '', unit: 'kg', completed: true }],
      memo: '',
      editingLogId: null,
    };
  },

  _renderPage(logId) {
    document.getElementById('content').innerHTML = `
      <div class="form-container">
        <h2 class="page-title">${logId ? '記録を編集' : 'トレーニングを記録'}</h2>
        <form id="log-form" novalidate>

          <div class="form-group">
            <label for="log-date">日付 <span class="required">*</span></label>
            <input type="date" id="log-date" max="${getTodayStr()}" value="${this.date}">
            <span class="field-error" id="err-date"></span>
          </div>

          <div id="exercise-blocks-container">
            ${this.exerciseBlocks.map(b => this._blockHtml(b)).join('')}
          </div>

          ${!logId ? `<button type="button" class="btn btn--add-exercise" id="add-exercise-btn">＋ 種目を追加</button>` : ''}

          <div class="form-actions">
            <button type="button" class="btn btn--secondary" id="cancel-btn">キャンセル</button>
            <button type="submit" class="btn btn--primary">保存する</button>
          </div>
        </form>
      </div>
    `;

    this._attachFormEvents(logId);
  },

  _blockHtml(block) {
    const exercises = ExerciseModel.getAll();
    const categories = ExerciseModel.getCategories();
    return `
      <div class="exercise-block" data-block-id="${block.blockId}">
        <div class="exercise-block__header">
          <span class="exercise-block__num">種目</span>
          <button type="button" class="btn-remove-block" data-block-id="${block.blockId}" title="この種目を削除">✕</button>
        </div>

        <div class="form-group">
          <input type="text" class="exercise-name-input" list="exercise-list-${block.blockId}"
            autocomplete="off" value="${escapeHtml(block.exerciseName)}"
            placeholder="種目名を入力または選択" data-block-id="${block.blockId}">
          <datalist id="exercise-list-${block.blockId}">
            ${exercises.map(e => `<option value="${escapeHtml(e.name)}" data-category="${escapeHtml(e.category)}">`).join('')}
          </datalist>
          <span class="field-error exercise-name-error" data-block-id="${block.blockId}"></span>
        </div>

        <div class="form-group category-row">
          <label>カテゴリ</label>
          <select class="exercise-category-select" data-block-id="${block.blockId}">
            ${categories.map(c => `<option value="${c}" ${block.category === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>

        <div class="prev-record-area" data-block-id="${block.blockId}"></div>

        <div class="sets-section">
          <table class="sets-table">
            <thead>
              <tr>
                <th>Set</th>
                <th>重量 (kg)</th>
                <th>回数</th>
                <th></th>
              </tr>
            </thead>
            <tbody class="sets-tbody" data-block-id="${block.blockId}">
              ${block.sets.map((s, i) => this._setRowHtml(i, s)).join('')}
            </tbody>
          </table>
          <button type="button" class="btn btn--add-set" data-block-id="${block.blockId}">＋ セット追加</button>
        </div>

        <div class="form-group" style="margin-top:12px;">
          <label>メモ</label>
          <textarea class="exercise-memo" data-block-id="${block.blockId}" maxlength="200" rows="2"
            placeholder="気づき・体調など">${escapeHtml(block.memo)}</textarea>
        </div>
      </div>
    `;
  },

  _setRowHtml(index, set = {}) {
    return `
      <tr class="set-tr" data-index="${index}">
        <td class="set-td-num">${index + 1}</td>
        <td class="set-td-weight">
          <input type="number" class="set-weight" min="0" step="0.5"
            value="${set.weight !== '' && set.weight !== undefined ? set.weight : ''}"
            placeholder="0">
        </td>
        <td class="set-td-reps">
          <input type="number" class="set-reps" min="1" step="1"
            value="${set.reps !== '' && set.reps !== undefined ? set.reps : ''}"
            placeholder="0">
        </td>
        <td class="set-td-del">
          <button type="button" class="btn-remove-set" aria-label="削除">✕</button>
        </td>
      </tr>
    `;
  },

  _attachFormEvents(logId) {
    const container = document.getElementById('exercise-blocks-container');

    // 種目を追加ボタン
    const addExBtn = document.getElementById('add-exercise-btn');
    if (addExBtn) {
      addExBtn.addEventListener('click', () => {
        const block = this._emptyBlock();
        this.exerciseBlocks.push(block);
        const div = document.createElement('div');
        div.innerHTML = this._blockHtml(block);
        container.appendChild(div.firstElementChild);
        // 新ブロックのイベントをアタッチ
        this._attachBlockEvents(block.blockId);
        // 種目名にフォーカス
        container.querySelector(`[data-block-id="${block.blockId}"].exercise-name-input`)?.focus();
      });
    }

    // 既存ブロックのイベント
    this.exerciseBlocks.forEach(b => this._attachBlockEvents(b.blockId));
    if (logId) {
      const b = this.exerciseBlocks[0];
      if (b && b.exerciseName) this._showPrevRecord(b.blockId, b.exerciseName, b.editingLogId);
    }

    document.getElementById('log-date').addEventListener('change', (e) => {
      this.date = e.target.value;
    });

    document.getElementById('cancel-btn').addEventListener('click', () => App.navigate('list'));

    document.getElementById('log-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this._submit(logId);
    });
  },

  _attachBlockEvents(blockId) {
    const container = document.getElementById('exercise-blocks-container');

    // 種目名変更
    const nameInput = container.querySelector(`.exercise-name-input[data-block-id="${blockId}"]`);
    if (nameInput) {
      const handler = (e) => {
        const name = e.target.value;
        const exercise = ExerciseModel.findByName(name);
        if (exercise) {
          container.querySelector(`.exercise-category-select[data-block-id="${blockId}"]`).value = exercise.category;
        }
        const block = this.exerciseBlocks.find(b => b.blockId === blockId);
        const excludeId = block ? block.editingLogId : null;
        this._showPrevRecord(blockId, name, excludeId);
      };
      nameInput.addEventListener('change', handler);
      nameInput.addEventListener('input', handler);
    }

    // カテゴリ変更
    const catSelect = container.querySelector(`.exercise-category-select[data-block-id="${blockId}"]`);
    if (catSelect) {
      catSelect.addEventListener('change', (e) => {
        const block = this.exerciseBlocks.find(b => b.blockId === blockId);
        if (block) block.category = e.target.value;
      });
    }

    // ブロック削除
    const removeBtn = container.querySelector(`.btn-remove-block[data-block-id="${blockId}"]`);
    if (removeBtn) {
      removeBtn.addEventListener('click', () => {
        if (this.exerciseBlocks.length <= 1) {
          showToast('1種目以上必要です', 'error');
          return;
        }
        if (!confirm('この種目を削除しますか？')) return;
        this.exerciseBlocks = this.exerciseBlocks.filter(b => b.blockId !== blockId);
        container.querySelector(`.exercise-block[data-block-id="${blockId}"]`)?.remove();
      });
    }

    // セット追加ボタン
    const addSetBtn = container.querySelector(`.btn--add-set[data-block-id="${blockId}"]`);
    if (addSetBtn) {
      addSetBtn.addEventListener('click', () => {
        const tbody = container.querySelector(`.sets-tbody[data-block-id="${blockId}"]`);
        const rows = tbody.querySelectorAll('.set-tr');
        const lastRow = rows[rows.length - 1];
        const lastWeight = lastRow ? lastRow.querySelector('.set-weight').value : '';
        const newIndex = rows.length;

        const temp = document.createElement('tbody');
        temp.innerHTML = this._setRowHtml(newIndex, { weight: lastWeight });
        const newTr = temp.firstElementChild;
        tbody.appendChild(newTr);
        this._updateSetNumbers(tbody);

        newTr.querySelector('.set-reps')?.focus();

        newTr.querySelector('.btn-remove-set').addEventListener('click', () => {
          if (tbody.querySelectorAll('.set-tr').length <= 1) {
            showToast('1セット以上必要です', 'error');
            return;
          }
          newTr.remove();
          this._updateSetNumbers(tbody);
        });
      });
    }

    // 既存セットの削除イベント
    const tbody = container.querySelector(`.sets-tbody[data-block-id="${blockId}"]`);
    if (tbody) {
      tbody.querySelectorAll('.btn-remove-set').forEach(btn => {
        btn.addEventListener('click', () => {
          if (tbody.querySelectorAll('.set-tr').length <= 1) {
            showToast('1セット以上必要です', 'error');
            return;
          }
          btn.closest('.set-tr').remove();
          this._updateSetNumbers(tbody);
        });
      });
    }
  },

  _updateSetNumbers(tbody) {
    tbody.querySelectorAll('.set-tr').forEach((tr, i) => {
      tr.dataset.index = i;
      tr.querySelector('.set-td-num').textContent = i + 1;
    });
  },

  _showPrevRecord(blockId, exerciseName, excludeId = null) {
    const area = document.querySelector(`.prev-record-area[data-block-id="${blockId}"]`);
    if (!area) return;
    const prev = WorkoutModel.getLastByExercise(exerciseName);
    if (!prev || prev.id === excludeId) {
      area.innerHTML = '';
      return;
    }
    area.innerHTML = `
      <div class="prev-record">
        前回 <strong>${formatDate(prev.date)}</strong>:
        ${prev.sets.map(s => `${s.weight}kg × ${s.reps}回`).join(' / ')}
      </div>
    `;
  },

  _submit(logId) {
    const date = document.getElementById('log-date').value;
    let valid = true;

    document.getElementById('err-date').textContent = '';
    if (!date) {
      document.getElementById('err-date').textContent = '日付を選択してください';
      valid = false;
    }

    // 各ブロックのバリデーション
    const container = document.getElementById('exercise-blocks-container');
    const results = [];

    this.exerciseBlocks.forEach(block => {
      const nameInput = container.querySelector(`.exercise-name-input[data-block-id="${block.blockId}"]`);
      const catSelect = container.querySelector(`.exercise-category-select[data-block-id="${block.blockId}"]`);
      const memoEl = container.querySelector(`.exercise-memo[data-block-id="${block.blockId}"]`);
      const errEl = container.querySelector(`.exercise-name-error[data-block-id="${block.blockId}"]`);
      const tbody = container.querySelector(`.sets-tbody[data-block-id="${block.blockId}"]`);

      const exerciseName = nameInput.value.trim();
      const category = catSelect.value;
      const memo = memoEl.value.trim();

      errEl.textContent = '';
      if (!exerciseName) {
        errEl.textContent = '種目を入力してください';
        valid = false;
        return;
      }

      const sets = [];
      tbody.querySelectorAll('.set-tr').forEach((tr, i) => {
        const weight = parseFloat(tr.querySelector('.set-weight').value);
        const reps = parseInt(tr.querySelector('.set-reps').value);
        if (!isNaN(weight) && !isNaN(reps) && reps > 0) {
          sets.push({ setNumber: i + 1, weight, reps, unit: 'kg', completed: true });
        }
      });

      if (sets.length === 0) {
        showToast(`「${exerciseName}」に有効なセットを入力してください`, 'error');
        valid = false;
        return;
      }

      ExerciseModel.add(exerciseName, category);
      const exerciseObj = ExerciseModel.findByName(exerciseName);

      results.push({
        id: block.editingLogId || undefined,
        date,
        exerciseId: exerciseObj ? exerciseObj.id : '',
        exerciseName,
        category,
        memo,
        sets,
      });
    });

    if (!valid || results.length === 0) return;

    results.forEach(data => WorkoutModel.save(data));
    showToast(`${results.length}種目を保存しました`);
    App.navigate('list');
  },
};
