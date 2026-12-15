import { DEFAULT_AVATAR } from '../data/avatarCatalog.js';
import { summarizeHydration } from '../utils/calculations.js';

const STORAGE_KEY = 'salada_colorida_local_v1';

const DEFAULT_PROFILE = {
  full_name: '',
  wake_time: '07:00',
  sleep_time: '23:00',
  water_goal_ml: 2000,
  water_reminder_enabled: false,
  water_reminder_interval_min: 60,
  calorie_goal: 2000,
  protein_goal_g: 120,
  carbs_goal_g: 220,
  fat_goal_g: 65,
};

function createEmptyState() {
  return {
    nextId: 1,
    profile: { ...DEFAULT_PROFILE },
    avatar: { ...DEFAULT_AVATAR },
    savedLooks: [],
    routineEntries: [],
    waterLogs: [],
    customFoods: [],
    mealLogs: [],
    favoriteMeals: [],
    workoutSplits: [],
    workoutExercises: [],
    workoutLogs: [],
    tasks: [],
    studySubjects: [],
    studyActivities: [],
  };
}

function readFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw);
    return {
      ...createEmptyState(),
      ...parsed,
      profile: { ...DEFAULT_PROFILE, ...(parsed.profile || {}) },
      avatar: { ...DEFAULT_AVATAR, ...(parsed.avatar || {}) },
    };
  } catch {
    return createEmptyState();
  }
}

function writeToStorage(snapshot) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors
  }
}

let reactionTimer = null;

export const store = {
  nextId: 1,
  profile: { ...DEFAULT_PROFILE },
  avatar: { ...DEFAULT_AVATAR },
  savedLooks: [],
  avatarReaction: { pose: 'wave', message: '' },
  routineEntries: [],
  waterLogs: [],
  customFoods: [],
  mealLogs: [],
  favoriteMeals: [],
  workoutSplits: [],
  workoutExercises: [],
  workoutLogs: [],
  tasks: [],
  studySubjects: [],
  studyActivities: [],
  listeners: new Set(),

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  },

  notify() {
    for (const fn of this.listeners) {
      fn(this);
    }
  },

  persist() {
    writeToStorage({
      nextId: this.nextId,
      profile: this.profile,
      avatar: this.avatar,
      savedLooks: this.savedLooks,
      routineEntries: this.routineEntries,
      waterLogs: this.waterLogs,
      customFoods: this.customFoods,
      mealLogs: this.mealLogs,
      favoriteMeals: this.favoriteMeals,
      workoutSplits: this.workoutSplits,
      workoutExercises: this.workoutExercises,
      workoutLogs: this.workoutLogs,
      tasks: this.tasks,
      studySubjects: this.studySubjects,
      studyActivities: this.studyActivities,
    });
  },

  initLocal() {
    const data = readFromStorage();
    this.nextId = data.nextId;
    this.profile = data.profile;
    this.avatar = data.avatar;
    this.savedLooks = data.savedLooks;
    this.routineEntries = data.routineEntries;
    this.waterLogs = data.waterLogs;
    this.customFoods = data.customFoods;
    this.mealLogs = data.mealLogs;
    this.favoriteMeals = data.favoriteMeals;
    this.workoutSplits = data.workoutSplits;
    this.workoutExercises = data.workoutExercises;
    this.workoutLogs = data.workoutLogs;
    this.tasks = data.tasks;
    this.studySubjects = data.studySubjects;
    this.studyActivities = data.studyActivities;

    if (this.avatar.reactionsEnabled !== false) {
      this.triggerAvatarReaction('wave', 'Que bom ter você por aqui!', 3600);
    } else {
      this.avatarReaction = { pose: 'idle', message: '' };
      this.notify();
    }
  },

  triggerAvatarReaction(pose, message = '', durationMs = 3200) {
    if (this.avatar.reactionsEnabled === false) return;
    if (reactionTimer) clearTimeout(reactionTimer);
    this.avatarReaction = { pose, message };
    this.notify();
    if (durationMs > 0) {
      reactionTimer = setTimeout(() => {
        this.avatarReaction = { pose: 'idle', message: '' };
        this.notify();
      }, durationMs);
    }
  },

  getUnlockedAchievements() {
    const unlocked = new Set();
    if (this.routineEntries.length > 0 || this.tasks.length > 0) {
      unlocked.add('primeiro_habito');
    }
    const hyd = summarizeHydration(this.waterLogs, this.profile.water_goal_ml);
    if (hyd.todayMl >= 1000 || this.waterLogs.reduce((s, w) => s + Number(w.amount_ml || 0), 0) >= 1000) {
      unlocked.add('meta_agua');
    }
    if (this.workoutSplits.length > 0 || this.workoutLogs.some((l) => l.status === 'concluido')) {
      unlocked.add('primeiro_treino');
    }
    return unlocked;
  },

  async saveAvatar(avatarConfig) {
    this.avatar = { ...DEFAULT_AVATAR, ...avatarConfig };
    this.persist();
    this.triggerAvatarReaction('celebrate', 'Novo visual salvo!');
    return this.avatar;
  },

  async saveLook(title, avatarConfig) {
    const look = {
      id: this.nextId++,
      title: String(title).trim(),
      avatar_config: { ...DEFAULT_AVATAR, ...avatarConfig },
      created_at: new Date().toISOString(),
    };
    this.savedLooks = [look, ...this.savedLooks];
    this.persist();
    this.notify();
    return look;
  },

  async deleteLook(id) {
    this.savedLooks = this.savedLooks.filter((l) => l.id !== id);
    this.persist();
    this.notify();
  },

  async saveProfile(patch) {
    this.profile = {
      ...DEFAULT_PROFILE,
      ...this.profile,
      ...patch,
      updated_at: new Date().toISOString(),
    };
    this.persist();
    this.notify();
    return this.profile;
  },

  async insertRow(_table, listKey, payload, prepend = true) {
    const now = new Date().toISOString();
    const row = {
      id: this.nextId++,
      created_at: now,
      consumed_at: now,
      ...payload,
    };
    this[listKey] = prepend ? [row, ...this[listKey]] : [...this[listKey], row];
    this.persist();

    if (listKey === 'workoutLogs' && payload.status === 'concluido') {
      this.triggerAvatarReaction('celebrate', 'Treino concluído! Mandou muito bem.');
    } else if (listKey === 'waterLogs' || listKey === 'routineEntries' || listKey === 'mealLogs') {
      this.triggerAvatarReaction('celebrate', 'Mais um passo registrado!');
    } else {
      this.notify();
    }
    return row;
  },

  async updateRow(_table, listKey, id, patch) {
    let updated = null;
    this[listKey] = this[listKey].map((item) => {
      if (item.id === id) {
        updated = { ...item, ...patch };
        return updated;
      }
      return item;
    });
    this.persist();

    if ((listKey === 'tasks' || listKey === 'studyActivities') && patch.status === 'concluida') {
      this.triggerAvatarReaction('celebrate', 'Atividade concluída!');
    } else if (listKey === 'workoutLogs' && patch.status === 'concluido') {
      this.triggerAvatarReaction('celebrate', 'Treino concluído!');
    } else {
      this.notify();
    }
    return updated;
  },

  async deleteRow(_table, listKey, id) {
    this[listKey] = this[listKey].filter((item) => item.id !== id);
    if (listKey === 'workoutSplits') {
      this.workoutExercises = this.workoutExercises.filter((ex) => ex.split_id !== id);
    }
    this.persist();
    this.notify();
  },
};
