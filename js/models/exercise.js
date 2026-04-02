// 種目マスタ CRUD

const DEFAULT_EXERCISES = [
  { id: 'ex-chest-1', name: 'ベンチプレス', category: '胸', isCustom: false },
  { id: 'ex-chest-2', name: 'インクラインベンチプレス', category: '胸', isCustom: false },
  { id: 'ex-chest-3', name: 'ダンベルフライ', category: '胸', isCustom: false },
  { id: 'ex-chest-4', name: 'ディップス', category: '胸', isCustom: false },
  { id: 'ex-back-1', name: 'デッドリフト', category: '背中', isCustom: false },
  { id: 'ex-back-2', name: 'ラットプルダウン', category: '背中', isCustom: false },
  { id: 'ex-back-3', name: 'ベントオーバーロウ', category: '背中', isCustom: false },
  { id: 'ex-back-4', name: 'チンニング', category: '背中', isCustom: false },
  { id: 'ex-shoulder-1', name: 'オーバーヘッドプレス', category: '肩', isCustom: false },
  { id: 'ex-shoulder-2', name: 'サイドレイズ', category: '肩', isCustom: false },
  { id: 'ex-shoulder-3', name: 'フロントレイズ', category: '肩', isCustom: false },
  { id: 'ex-shoulder-4', name: 'フェイスプル', category: '肩', isCustom: false },
  { id: 'ex-arm-1', name: 'バーベルカール', category: '腕', isCustom: false },
  { id: 'ex-arm-2', name: 'ハンマーカール', category: '腕', isCustom: false },
  { id: 'ex-arm-3', name: 'トライセプスプレスダウン', category: '腕', isCustom: false },
  { id: 'ex-arm-4', name: 'スカルクラッシャー', category: '腕', isCustom: false },
  { id: 'ex-leg-1', name: 'スクワット', category: '脚', isCustom: false },
  { id: 'ex-leg-2', name: 'レッグプレス', category: '脚', isCustom: false },
  { id: 'ex-leg-3', name: 'レッグカール', category: '脚', isCustom: false },
  { id: 'ex-leg-4', name: 'カーフレイズ', category: '脚', isCustom: false },
  { id: 'ex-leg-5', name: 'ルーマニアンデッドリフト', category: '脚', isCustom: false },
  { id: 'ex-abs-1', name: 'クランチ', category: '腹', isCustom: false },
  { id: 'ex-abs-2', name: 'プランク', category: '腹', isCustom: false },
  { id: 'ex-abs-3', name: 'レッグレイズ', category: '腹', isCustom: false },
  { id: 'ex-abs-4', name: 'アブローラー', category: '腹', isCustom: false },
  { id: 'ex-cardio-1', name: 'ランニング', category: '有酸素', isCustom: false },
  { id: 'ex-cardio-2', name: 'サイクリング', category: '有酸素', isCustom: false },
  { id: 'ex-cardio-3', name: 'ジャンプロープ', category: '有酸素', isCustom: false },
  { id: 'ex-cardio-4', name: '水泳', category: '有酸素', isCustom: false },
];

const ExerciseModel = {
  init() {
    if (Storage.getExercises().length === 0) {
      Storage.saveExercises(DEFAULT_EXERCISES);
    }
  },

  getAll() {
    return Storage.getExercises().sort((a, b) => a.category.localeCompare(b.category, 'ja') || a.name.localeCompare(b.name, 'ja'));
  },

  findByName(name) {
    return Storage.getExercises().find(e => e.name === name);
  },

  add(name, category) {
    const exercises = Storage.getExercises();
    const existing = exercises.find(e => e.name === name);
    if (existing) return existing;
    const exercise = { id: generateId(), name, category: category || 'その他', isCustom: true };
    exercises.push(exercise);
    Storage.saveExercises(exercises);
    return exercise;
  },

  delete(id) {
    const exercises = Storage.getExercises().filter(e => e.id !== id);
    Storage.saveExercises(exercises);
  },

  getCategories() {
    return ['胸', '背中', '肩', '腕', '脚', '腹', '有酸素', 'その他'];
  },
};
