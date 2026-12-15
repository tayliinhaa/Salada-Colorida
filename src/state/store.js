import { supabase } from '../supabaseClient.js';

const DEFAULT_PROFILE = {
  full_name: '',
  email: '',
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

export const store = {
  user: null,
  recoveryMode: false,
  loading: false,
  error: null,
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

  resetData() {
    this.profile = { ...DEFAULT_PROFILE };
    this.routineEntries = [];
    this.waterLogs = [];
    this.customFoods = [];
    this.mealLogs = [];
    this.favoriteMeals = [];
    this.workoutSplits = [];
    this.workoutExercises = [];
    this.workoutLogs = [];
    this.tasks = [];
    this.studySubjects = [];
    this.studyActivities = [];
    this.notify();
  },

  async initAuth(onAuthChange) {
    const { data } = await supabase.auth.getSession();
    this.user = data.session?.user ?? null;
    if (this.user) {
      await this.loadAll();
    } else {
      this.resetData();
    }
    if (onAuthChange) onAuthChange(this.user);

    supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        this.recoveryMode = true;
      }
      const prevId = this.user?.id ?? null;
      this.user = session?.user ?? null;
      if (this.user && this.user.id !== prevId) {
        await this.loadAll();
      } else if (!this.user) {
        this.resetData();
      }
      if (onAuthChange) onAuthChange(this.user);
    });
  },

  async signUp(email, password, fullName) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName || '' } },
    });
    if (error) throw error;
    if (data.session?.user) {
      this.user = data.session.user;
      await supabase.from('user_profiles').upsert({
        id: data.session.user.id,
        full_name: fullName || '',
        email: data.session.user.email || email,
      });
      await this.loadAll();
    }
    return data;
  },

  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    this.recoveryMode = false;
    return data;
  },

  async resetPassword(email) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });
    if (error) throw error;
  },

  async updatePassword(newPassword) {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
    this.recoveryMode = false;
    this.notify();
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    this.user = null;
    this.resetData();
  },

  async loadAll() {
    if (!this.user) return;
    this.loading = true;
    this.error = null;
    this.notify();

    try {
      const [
        profileRes,
        routineRes,
        waterRes,
        customFoodsRes,
        mealRes,
        favMealRes,
        splitsRes,
        exercisesRes,
        workoutLogsRes,
        tasksRes,
        subjectsRes,
        activitiesRes,
      ] = await Promise.all([
        supabase.from('user_profiles').select('*').eq('id', this.user.id).maybeSingle(),
        supabase.from('routine_entries').select('*').order('created_at', { ascending: false }),
        supabase.from('water_logs').select('*').order('consumed_at', { ascending: false }),
        supabase.from('custom_foods').select('*').order('name', { ascending: true }),
        supabase.from('meal_logs').select('*').order('meal_date', { ascending: false }).order('meal_time', { ascending: true }),
        supabase.from('favorite_meals').select('*').order('created_at', { ascending: false }),
        supabase.from('workout_splits').select('*').order('weekday', { ascending: true }).order('scheduled_time', { ascending: true }),
        supabase.from('workout_exercises').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true }),
        supabase.from('workout_logs').select('*').order('log_date', { ascending: false }),
        supabase.from('tasks').select('*').order('due_date', { ascending: true }).order('due_time', { ascending: true }),
        supabase.from('study_subjects').select('*').order('weekday', { ascending: true }).order('class_time', { ascending: true }),
        supabase.from('study_activities').select('*').order('due_date', { ascending: true }),
      ]);

      const firstErr = [
        profileRes,
        routineRes,
        waterRes,
        customFoodsRes,
        mealRes,
        favMealRes,
        splitsRes,
        exercisesRes,
        workoutLogsRes,
        tasksRes,
        subjectsRes,
        activitiesRes,
      ].find((r) => r.error)?.error;

      if (firstErr) throw firstErr;

      if (!profileRes.data) {
        const defaultName =
          this.user.user_metadata?.full_name || this.user.user_metadata?.display_name || '';
        const { data: created } = await supabase
          .from('user_profiles')
          .upsert({
            id: this.user.id,
            full_name: defaultName,
            email: this.user.email || '',
          })
          .select()
          .single();
        this.profile = { ...DEFAULT_PROFILE, ...(created || {}) };
      } else {
        this.profile = { ...DEFAULT_PROFILE, ...profileRes.data };
      }

      this.routineEntries = routineRes.data || [];
      this.waterLogs = waterRes.data || [];
      this.customFoods = customFoodsRes.data || [];
      this.mealLogs = mealRes.data || [];
      this.favoriteMeals = favMealRes.data || [];
      this.workoutSplits = splitsRes.data || [];
      this.workoutExercises = exercisesRes.data || [];
      this.workoutLogs = workoutLogsRes.data || [];
      this.tasks = tasksRes.data || [];
      this.studySubjects = subjectsRes.data || [];
      this.studyActivities = activitiesRes.data || [];
    } catch (err) {
      this.error = err.message || 'Erro ao carregar dados do Supabase.';
    } finally {
      this.loading = false;
      this.notify();
    }
  },

  async saveProfile(patch) {
    if (!this.user) return;
    const payload = {
      ...this.profile,
      ...patch,
      id: this.user.id,
      email: this.profile.email || this.user.email || '',
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await supabase.from('user_profiles').upsert(payload).select().single();
    if (error) throw error;
    this.profile = { ...DEFAULT_PROFILE, ...data };
    this.notify();
    return data;
  },

  // Generic helpers
  async insertRow(table, listKey, payload, prepend = true) {
    const { data, error } = await supabase
      .from(table)
      .insert({ ...payload, user_id: this.user.id })
      .select()
      .single();
    if (error) throw error;
    this[listKey] = prepend ? [data, ...this[listKey]] : [...this[listKey], data];
    this.notify();
    return data;
  },

  async updateRow(table, listKey, id, patch) {
    const { data, error } = await supabase
      .from(table)
      .update(patch)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    this[listKey] = this[listKey].map((item) => (item.id === id ? data : item));
    this.notify();
    return data;
  },

  async deleteRow(table, listKey, id) {
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) throw error;
    this[listKey] = this[listKey].filter((item) => item.id !== id);
    this.notify();
  },
};
