export function toLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function timeToMinutes(timeStr) {
  if (!timeStr) return null;
  const [hh, mm] = String(timeStr).slice(0, 5).split(':').map(Number);
  if (Number.isNaN(hh) || Number.isNaN(mm)) return null;
  return hh * 60 + mm;
}

export function minutesToTime(totalMinutes) {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMinutes)));
  const hh = String(Math.floor(clamped / 60)).padStart(2, '0');
  const mm = String(clamped % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function calculateNutritionForGrams(food, grams) {
  const ratio = Number(grams) / 100;
  return {
    calories: Number((Number(food.calories) * ratio).toFixed(1)),
    protein_g: Number((Number(food.protein) * ratio).toFixed(1)),
    carbs_g: Number((Number(food.carbs) * ratio).toFixed(1)),
    fat_g: Number((Number(food.fat) * ratio).toFixed(1)),
  };
}

export function summarizeMeals(mealLogs) {
  return mealLogs.reduce(
    (acc, item) => {
      acc.calories += Number(item.calories || 0);
      acc.protein_g += Number(item.protein_g || 0);
      acc.carbs_g += Number(item.carbs_g || 0);
      acc.fat_g += Number(item.fat_g || 0);
      return acc;
    },
    { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 },
  );
}

export function summarizeHydration(waterLogs, goalMl, referenceDate = new Date()) {
  const todayStr = toLocalDateString(referenceDate);
  const weekAgo = new Date(referenceDate);
  weekAgo.setDate(weekAgo.getDate() - 6);
  const weekStartStr = toLocalDateString(weekAgo);
  const monthPrefix = todayStr.slice(0, 7);

  let todayMl = 0;
  let weekMl = 0;
  let monthMl = 0;
  const todayEntries = [];

  for (const log of waterLogs) {
    const logDate = toLocalDateString(new Date(log.consumed_at));
    const amount = Number(log.amount_ml || 0);
    if (logDate === todayStr) {
      todayMl += amount;
      todayEntries.push(log);
    }
    if (logDate >= weekStartStr && logDate <= todayStr) {
      weekMl += amount;
    }
    if (logDate.startsWith(monthPrefix)) {
      monthMl += amount;
    }
  }

  const safeGoal = Math.max(1, Number(goalMl || 2000));
  const remainingMl = Math.max(0, safeGoal - todayMl);
  const percent = Math.min(100, Math.round((todayMl / safeGoal) * 100));

  return {
    todayMl,
    weekMl,
    monthMl,
    remainingMl,
    percent,
    goalMl: safeGoal,
    todayEntries,
  };
}

/**
 * Builds chronological timeline items for a target date, detects time conflicts,
 * and computes free time slots between wake_time and sleep_time.
 */
export function buildDailyAgenda({
  dateStr,
  profile,
  tasks,
  mealLogs,
  waterLogs,
  workoutSplits,
  studySubjects,
  studyActivities,
}) {
  const targetDate = new Date(`${dateStr}T12:00:00`);
  const weekday = targetDate.getDay();
  const items = [];

  const wakeTime = (profile?.wake_time || '07:00').slice(0, 5);
  const sleepTime = (profile?.sleep_time || '23:00').slice(0, 5);

  items.push({
    id: 'wake',
    kind: 'rotina',
    kindLabel: 'Acordar',
    title: 'Início do dia',
    startMin: timeToMinutes(wakeTime) ?? 420,
    durationMin: 15,
    timeLabel: wakeTime,
    status: 'fixo',
  });

  for (const task of tasks) {
    const matchesDate =
      task.due_date === dateStr ||
      (task.recurrence === 'diaria' && task.due_date <= dateStr) ||
      (task.recurrence === 'semanal' &&
        task.due_date <= dateStr &&
        new Date(`${task.due_date}T12:00:00`).getDay() === weekday) ||
      (task.recurrence === 'mensal' &&
        task.due_date <= dateStr &&
        task.due_date.slice(8, 10) === dateStr.slice(8, 10));

    if (!matchesDate) continue;
    const startMin = timeToMinutes(task.due_time);
    items.push({
      id: `task-${task.id}`,
      rawId: task.id,
      sourceType: 'task',
      kind: 'tarefa',
      kindLabel: task.category,
      title: task.title,
      description: task.description,
      startMin,
      durationMin: Number(task.duration_min || 45),
      timeLabel: startMin !== null ? minutesToTime(startMin) : 'Sem horário',
      status: task.status,
      priority: task.priority,
    });
  }

  for (const split of workoutSplits) {
    if (Number(split.weekday) !== weekday) continue;
    const startMin = timeToMinutes(split.scheduled_time || '18:00');
    items.push({
      id: `workout-${split.id}`,
      rawId: split.id,
      sourceType: 'workout',
      kind: 'academia',
      kindLabel: 'Academia',
      title: split.name,
      startMin,
      durationMin: 60,
      timeLabel: startMin !== null ? minutesToTime(startMin) : '18:00',
      status: 'planejado',
    });
  }

  for (const subj of studySubjects) {
    if (subj.weekday === null || subj.weekday === undefined) continue;
    if (Number(subj.weekday) !== weekday) continue;
    const startMin = timeToMinutes(subj.class_time || '19:00');
    items.push({
      id: `subject-${subj.id}`,
      rawId: subj.id,
      sourceType: 'subject',
      kind: 'aula',
      kindLabel: 'Aula',
      title: subj.name,
      description: subj.professor ? `Prof. ${subj.professor}` : '',
      startMin,
      durationMin: Number(subj.duration_min || 90),
      timeLabel: startMin !== null ? minutesToTime(startMin) : '19:00',
      status: 'aula',
    });
  }

  for (const act of studyActivities) {
    if (act.due_date !== dateStr) continue;
    const startMin = timeToMinutes(act.due_time || '20:00');
    items.push({
      id: `study-${act.id}`,
      rawId: act.id,
      sourceType: 'study',
      kind: 'estudo',
      kindLabel: act.activity_type,
      title: `${act.subject_name}: ${act.title}`,
      startMin,
      durationMin: 45,
      timeLabel: act.due_time ? String(act.due_time).slice(0, 5) : 'Entrega',
      status: act.status,
      priority: act.priority,
    });
  }

  // Group meal logs by meal_type + time for cleaner timeline
  const mealGroups = new Map();
  for (const m of mealLogs) {
    if (m.meal_date !== dateStr) continue;
    const key = `${m.meal_type}-${String(m.meal_time).slice(0, 5)}`;
    if (!mealGroups.has(key)) {
      mealGroups.set(key, {
        meal_type: m.meal_type,
        time: String(m.meal_time).slice(0, 5),
        calories: 0,
        items: [],
      });
    }
    const g = mealGroups.get(key);
    g.calories += Number(m.calories || 0);
    g.items.push(m.food_name);
  }
  const mealNames = {
    cafe: 'Café da manhã',
    almoco: 'Almoço',
    lanche: 'Lanche',
    jantar: 'Jantar',
    ceia: 'Ceia',
  };
  for (const [key, g] of mealGroups) {
    const startMin = timeToMinutes(g.time);
    items.push({
      id: `meal-${key}`,
      kind: 'alimentacao',
      kindLabel: mealNames[g.meal_type] || 'Refeição',
      title: `${mealNames[g.meal_type] || 'Refeição'} (${Math.round(g.calories)} kcal)`,
      description: g.items.join(', '),
      startMin,
      durationMin: 30,
      timeLabel: g.time,
      status: 'registrado',
    });
  }

  for (const w of waterLogs) {
    const d = toLocalDateString(new Date(w.consumed_at));
    if (d !== dateStr) continue;
    const dt = new Date(w.consumed_at);
    const startMin = dt.getHours() * 60 + dt.getMinutes();
    items.push({
      id: `water-${w.id}`,
      kind: 'hidratacao',
      kindLabel: 'Hidratação',
      title: `Água: ${w.amount_ml} ml`,
      description: w.note || '',
      startMin,
      durationMin: 5,
      timeLabel: minutesToTime(startMin),
      status: 'registrado',
    });
  }

  items.sort((a, b) => {
    if (a.startMin === null && b.startMin === null) return 0;
    if (a.startMin === null) return 1;
    if (b.startMin === null) return -1;
    return a.startMin - b.startMin;
  });

  // Detect conflicts among timed blocks > 10 min (excluding water sips and wake marker)
  const blockItems = items.filter(
    (i) => i.startMin !== null && i.durationMin >= 15 && i.id !== 'wake' && i.status !== 'concluida',
  );
  const conflicts = [];
  for (let i = 0; i < blockItems.length; i += 1) {
    for (let j = i + 1; j < blockItems.length; j += 1) {
      const a = blockItems[i];
      const b = blockItems[j];
      const aEnd = a.startMin + a.durationMin;
      const bEnd = b.startMin + b.durationMin;
      if (a.startMin < bEnd && b.startMin < aEnd) {
        conflicts.push({
          first: a,
          second: b,
          message: `"${a.title}" (${a.timeLabel}) sobrepõe "${b.title}" (${b.timeLabel})`,
        });
      }
    }
  }

  // Compute free slots between wakeTime and sleepTime
  const wakeMin = timeToMinutes(wakeTime) ?? 420;
  const sleepMin = timeToMinutes(sleepTime) ?? 1380;
  const busy = blockItems
    .map((b) => [Math.max(wakeMin, b.startMin), Math.min(sleepMin, b.startMin + b.durationMin)])
    .filter(([s, e]) => e > s)
    .sort((a, b) => a[0] - b[0]);

  const merged = [];
  for (const interval of busy) {
    if (!merged.length || interval[0] > merged[merged.length - 1][1]) {
      merged.push([...interval]);
    } else {
      merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], interval[1]);
    }
  }

  const freeSlots = [];
  let cursor = wakeMin;
  for (const [s, e] of merged) {
    if (s - cursor >= 20) {
      freeSlots.push({ startMin: cursor, endMin: s, label: `${minutesToTime(cursor)} – ${minutesToTime(s)} (${s - cursor} min)` });
    }
    cursor = Math.max(cursor, e);
  }
  if (sleepMin - cursor >= 20) {
    freeSlots.push({ startMin: cursor, endMin: sleepMin, label: `${minutesToTime(cursor)} – ${minutesToTime(sleepMin)} (${sleepMin - cursor} min)` });
  }

  return { items, conflicts, freeSlots };
}
