// 計算ロジック

function calc1RM(weight, reps) {
  if (reps <= 0 || weight <= 0) return 0;
  if (reps === 1) return weight;
  return Math.round(weight * (1 + reps / 30) * 10) / 10;
}

function calcVolume(sets) {
  return sets.reduce((sum, s) => sum + (s.weight * s.reps), 0);
}

function calcMaxWeight(sets) {
  if (!sets || sets.length === 0) return 0;
  return Math.max(...sets.map(s => s.weight));
}

function calcBestSet1RM(sets) {
  if (!sets || sets.length === 0) return 0;
  return Math.max(...sets.map(s => calc1RM(s.weight, s.reps)));
}
