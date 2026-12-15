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
    };
  } catch {
    return createEmptyState();
  }
}

function writeToStorage(snapshot) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore quota errors only if storage is full
  }
}

export const store = {
  nextId: 1,
  profile: { ...DEFAULT_PROFILE },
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
    this.notify();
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
    this.notify();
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
