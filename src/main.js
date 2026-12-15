import './style.css';
import { store } from './state/store.js';
import {
  renderAuthGate,
  renderPasswordUpdateView,
  renderTopbarUser,
} from './components/authView.js';
import { renderDashboardView } from './components/dashboardView.js';
import { renderHydrationView } from './components/hydrationView.js';
import { renderNutritionView } from './components/nutritionView.js';
import { renderWorkoutView } from './components/workoutView.js';
import { renderRoutineView } from './components/routineView.js';
import { renderStudiesView } from './components/studiesView.js';
import { timeToMinutes } from './utils/calculations.js';
import { showToast } from './utils/dom.js';

const appRoot = document.getElementById('app-root');
const mainNav = document.getElementById('main-nav');
const topbarUserSlot = document.getElementById('topbar-user-slot');

const ROUTES = {
  dashboard: renderDashboardView,
  hydration: renderHydrationView,
  nutrition: renderNutritionView,
  workout: renderWorkoutView,
  routine: renderRoutineView,
  studies: renderStudiesView,
};

let currentRoute = 'dashboard';
let lastReminderAt = 0;

function navigateTo(route) {
  if (!ROUTES[route]) route = 'dashboard';
  currentRoute = route;
  if (window.location.hash !== `#${route}`) {
    history.replaceState(null, '', `#${route}`);
  }
  updateNavActive();
  renderCurrentView();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateNavActive() {
  mainNav.querySelectorAll('[data-route]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.route === currentRoute);
  });
}

function renderCurrentView() {
  renderTopbarUser(topbarUserSlot);

  if (!store.user) {
    mainNav.hidden = true;
    renderAuthGate(appRoot);
    return;
  }

  if (store.recoveryMode) {
    mainNav.hidden = true;
    renderPasswordUpdateView(appRoot);
    return;
  }

  mainNav.hidden = false;
  updateNavActive();

  if (store.loading && store.routineEntries.length === 0 && store.waterLogs.length === 0) {
    appRoot.innerHTML = `<div class="loading-box">Carregando seus dados...</div>`;
    return;
  }

  if (store.error) {
    appRoot.innerHTML = `<div class="alert-box alert-danger">Erro ao sincronizar: ${store.error}</div>`;
    return;
  }

  const renderer = ROUTES[currentRoute] || renderDashboardView;
  renderer(appRoot, navigateTo);
}

mainNav.querySelectorAll('[data-route]').forEach((btn) => {
  btn.addEventListener('click', () => navigateTo(btn.dataset.route));
});

// Water reminder loop respecting wake_time and sleep_time
setInterval(() => {
  if (!store.user || !store.profile.water_reminder_enabled) return;
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const wakeMin = timeToMinutes(store.profile.wake_time) ?? 420;
  const sleepMin = timeToMinutes(store.profile.sleep_time) ?? 1380;

  const isAwake =
    wakeMin <= sleepMin
      ? nowMin >= wakeMin && nowMin <= sleepMin
      : nowMin >= wakeMin || nowMin <= sleepMin;
  if (!isAwake) return;

  const intervalMs = Number(store.profile.water_reminder_interval_min || 60) * 60 * 1000;
  if (Date.now() - lastReminderAt >= intervalMs) {
    lastReminderAt = Date.now();
    showToast('Lembrete de hidratação: que tal beber um pouco de água?');
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Salada Colorida — Hidratação', {
        body: 'Hora de fazer uma pausa e beber água no seu ritmo.',
      });
    }
  }
}, 30000);

const initialHash = window.location.hash.replace('#', '');
if (ROUTES[initialHash]) {
  currentRoute = initialHash;
}

store.subscribe(() => {
  renderCurrentView();
});

store.initAuth(() => {
  renderCurrentView();
});
