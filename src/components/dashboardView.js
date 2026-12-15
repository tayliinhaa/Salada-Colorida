import { store } from '../state/store.js';
import {
  buildDailyAgenda,
  summarizeHydration,
  summarizeMeals,
  timeToMinutes,
  toLocalDateString,
} from '../utils/calculations.js';
import { escapeHtml, formatDateBR, showToast, WEEKDAYS } from '../utils/dom.js';
import { renderAvatarSvg } from './avatarRenderer.js';

function getGreeting(hour) {
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

const CATEGORY_LABELS = {
  treino: 'Movimento & treino',
  alimentacao: 'Alimentação',
  'bem-estar': 'Bem-estar',
};

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'long',
});

export function renderDashboardView(container, navigateTo) {
  let editingRoutineId = null;
  let reschedulingTaskId = null;

  function draw() {
    const now = new Date();
    const todayStr = toLocalDateString(now);
    const todayWeekday = now.getDay();
    const nowMin = now.getHours() * 60 + now.getMinutes();

    const water = summarizeHydration(store.waterLogs, store.profile.water_goal_ml, now);
    const todayMeals = store.mealLogs.filter((m) => m.meal_date === todayStr);
    const mealTotals = summarizeMeals(todayMeals);
    const calorieGoal = Number(store.profile.calorie_goal || 2000);

    const todaySplits = store.workoutSplits.filter((s) => Number(s.weekday) === todayWeekday);
    const completedWorkouts = store.workoutLogs.filter((l) => l.status === 'concluido').length;
    const todayDoneWorkouts = store.workoutLogs.filter(
      (l) => l.log_date === todayStr && l.status === 'concluido',
    ).length;

    const agenda = buildDailyAgenda({
      dateStr: todayStr,
      profile: store.profile,
      tasks: store.tasks,
      mealLogs: store.mealLogs,
      waterLogs: store.waterLogs,
      workoutSplits: store.workoutSplits,
      studySubjects: store.studySubjects,
      studyActivities: store.studyActivities,
    });

    const pendingTasks = store.tasks.filter((t) => t.status !== 'concluida');
    const overdueTasks = pendingTasks.filter((t) => t.due_date < todayStr);
    const upcomingCommitments = agenda.items.filter(
      (item) =>
        item.startMin !== null &&
        item.startMin >= nowMin &&
        item.startMin <= nowMin + 120 &&
        item.status !== 'concluida' &&
        item.id !== 'wake',
    );

    const soonDate = new Date(now);
    soonDate.setDate(soonDate.getDate() + 3);
    const soonStr = toLocalDateString(soonDate);
    const studyAlerts = store.studyActivities.filter(
      (a) => a.status !== 'concluida' && a.due_date <= soonStr,
    );

    const firstFreeSlot = agenda.freeSlots[0]?.label || null;
    const greeting = getGreeting(now.getHours());
    const userName = store.profile.full_name?.trim();
    const sleepMin = timeToMinutes(store.profile.sleep_time) ?? 1380;
    const allDayDone =
      pendingTasks.length === 0 &&
      (todaySplits.length === 0 || todayDoneWorkouts >= todaySplits.length) &&
      store.tasks.length + todaySplits.length > 0;

    let avatarPose = store.avatarReaction?.pose || 'idle';
    if (avatarPose === 'idle') {
      if (nowMin >= sleepMin || now.getHours() >= 22) {
        avatarPose = 'relax';
      } else if (allDayDone) {
        avatarPose = 'celebrate';
      }
    }

    const welcomingMsg =
      store.avatarReaction?.message ||
      (allDayDone
        ? 'Suas atividades de hoje estão em dia. Aproveite para descansar com leveza.'
        : 'Um passo de cada vez, no seu tempo. O importante é cuidar de você com acolhimento.');

    container.innerHTML = `
      <section class="hero-lifestyle">
        <div class="hero-copy">
          <p class="eyebrow"><span class="eyebrow-line"></span>SEU ESPAÇO, SEU JEITO.</p>
          <h1>${greeting}${userName ? `, <span>${escapeHtml(userName)}</span>` : ', <span>no seu ritmo</span>'}.</h1>
          <p class="hero-description">${escapeHtml(welcomingMsg)}</p>

          <div class="hero-daily-pills">
            <span class="mini-stat-pill">Água: <strong>${water.todayMl}/${water.goalMl} ml</strong></span>
            <span class="mini-stat-pill">Calorias: <strong>${Math.round(mealTotals.calories)} kcal</strong></span>
            <span class="mini-stat-pill">Tarefas pendentes: <strong>${pendingTasks.length}</strong></span>
          </div>

          <div class="hero-actions">
            <button type="button" class="jump-link" data-nav="avatar">Personalizar meu personagem</button>
            <a class="btn-secondary" href="#registrar">+ Registrar um hábito</a>
            <button type="button" class="btn-ghost" data-nav="routine">Ver agenda</button>
          </div>
        </div>

        <div class="hero-avatar-stage">
          <div class="avatar-bubble">${escapeHtml(welcomingMsg)}</div>
          <div class="hero-avatar-frame">
            ${renderAvatarSvg(store.avatar, { pose: avatarPose, className: 'avatar-svg avatar-svg-home' })}
          </div>
        </div>
      </section>

      <section class="dashboard-cards-grid" aria-label="Resumo diário integrado">
        <article class="panel-card water-dash-card">
          <div class="card-head-row">
            <div>
              <p class="eyebrow">HIDRATAÇÃO</p>
              <h3>Água de hoje</h3>
            </div>
            <button type="button" class="btn-ghost btn-sm" data-nav="hydration">Abrir módulo →</button>
          </div>
          <div class="water-dash-numbers">
            <strong>${water.todayMl} ml</strong>
            <span>de ${water.goalMl} ml · faltam ${water.remainingMl} ml (${water.percent}%)</span>
          </div>
          <div class="progress-track large-track">
            <div class="progress-fill" style="width:${water.percent}%"></div>
          </div>
          <div class="quick-ml-row">
            <button type="button" class="btn-chip" data-dash-water="150">+150 ml</button>
            <button type="button" class="btn-chip" data-dash-water="250">+250 ml</button>
            <button type="button" class="btn-chip" data-dash-water="500">+500 ml</button>
          </div>
          <form id="dash-water-custom-form" class="dash-inline-water">
            <input type="number" name="amount_ml" min="10" max="5000" placeholder="Outro valor (ml)" required />
            <button type="submit" class="btn-primary btn-sm">Adicionar</button>
          </form>
        </article>

        <article class="panel-card wellness-card">
          <div class="card-head-row">
            <div>
              <p class="eyebrow">VISÃO GERAL DA SAÚDE</p>
              <h3>Meu bem-estar</h3>
            </div>
            <button type="button" class="btn-ghost btn-sm" data-nav="nutrition">Alimentação →</button>
          </div>
          <div class="wellness-metrics">
            <div class="metric-box">
              <span>Água hoje</span>
              <strong>${water.todayMl} / ${water.goalMl} ml</strong>
            </div>
            <div class="metric-box">
              <span>Calorias hoje</span>
              <strong>${Math.round(mealTotals.calories)} / ${calorieGoal} kcal</strong>
            </div>
            <div class="metric-box">
              <span>Macros (P / C / G)</span>
              <strong>${mealTotals.protein_g.toFixed(0)}g · ${mealTotals.carbs_g.toFixed(0)}g · ${mealTotals.fat_g.toFixed(0)}g</strong>
            </div>
            <div class="metric-box">
              <span>Treinos realizados</span>
              <strong>${completedWorkouts} no total (${todayDoneWorkouts} hoje)</strong>
            </div>
            <div class="metric-box">
              <span>Treino programado</span>
              <strong>${todaySplits.length > 0 ? escapeHtml(todaySplits.map((s) => s.name).join(', ')) : 'Dia de descanso'}</strong>
            </div>
            <div class="metric-box">
              <span>Hábitos registrados</span>
              <strong>${store.routineEntries.length} registros</strong>
            </div>
          </div>
          <form id="dash-profile-form" class="dash-inline-water" style="margin-top: 12px;">
            <input type="text" name="full_name" value="${escapeHtml(store.profile.full_name || '')}" placeholder="Seu nome completo" maxlength="120" required />
            <button type="submit" class="btn-secondary btn-sm">Salvar nome</button>
          </form>
        </article>
      </section>

      <section class="dashboard-cards-grid">
        <article class="panel-card">
          <div class="card-head-row">
            <div>
              <p class="eyebrow">ACADEMIA (${WEEKDAYS[todayWeekday].toUpperCase()})</p>
              <h3>Treino programado para hoje</h3>
            </div>
            <button type="button" class="btn-ghost btn-sm" data-nav="workout">Gerenciar treinos →</button>
          </div>
          ${
            todaySplits.length === 0
              ? `<p class="empty-state compact">Nenhum treino programado para ${WEEKDAYS[todayWeekday]}. Aproveite para descansar ou planejar na aba Academia.</p>`
              : todaySplits
                  .map((sp) => {
                    const log = store.workoutLogs.find((l) => l.log_date === todayStr && l.split_id === sp.id);
                    const exCount = store.workoutExercises.filter((e) => e.split_id === sp.id).length;
                    return `
                      <div class="list-row">
                        <div>
                          <strong>${escapeHtml(sp.name)}</strong>
                          <span class="row-meta">${String(sp.scheduled_time || '18:00').slice(0, 5)} · ${exCount} exercícios</span>
                        </div>
                        <span class="status-pill status-${log?.status || 'pendente'}">
                          ${log ? (log.status === 'concluido' ? 'Concluído' : log.status === 'nao_realizado' ? 'Não realizado' : 'Parcial') : 'Pendente'}
                        </span>
                      </div>
                    `;
                  })
                  .join('')
          }
        </article>

        <article class="panel-card smart-card">
          <div class="card-head-row">
            <div>
              <p class="eyebrow">EXPERIÊNCIA INTELIGENTE</p>
              <h3>Resumo & alertas do dia</h3>
            </div>
            <button type="button" class="btn-ghost btn-sm" data-nav="studies">Estudos →</button>
          </div>
          <div class="smart-alerts-list">
            ${
              agenda.conflicts.length > 0
                ? `<div class="alert-box alert-danger">
                    <strong>Conflito de horário:</strong> ${escapeHtml(agenda.conflicts[0].message)}
                  </div>`
                : ''
            }
            ${
              upcomingCommitments.length > 0
                ? `<div class="alert-box alert-info">
                    <strong>Próximos compromissos (2h):</strong>
                    ${upcomingCommitments.map((c) => `${c.timeLabel} ${escapeHtml(c.title)}`).join(' · ')}
                  </div>`
                : ''
            }
            ${
              studyAlerts.length > 0
                ? `<div class="alert-box alert-warn">
                    <strong>Faculdade & prazos (${studyAlerts.length}):</strong>
                    ${studyAlerts
                      .slice(0, 3)
                      .map((a) => `${escapeHtml(a.title)} (${a.due_date < todayStr ? 'Atrasada' : formatDateBR(a.due_date)})`)
                      .join(' · ')}
                  </div>`
                : ''
            }
            <div class="smart-suggestion">
              <strong>Tarefas pendentes:</strong> ${pendingTasks.length} (${overdueTasks.length} atrasadas).
              ${
                firstFreeSlot && pendingTasks.length > 0
                  ? `<span>Sugestão de encaixe livre hoje: <strong>${firstFreeSlot}</strong>.</span>`
                  : ''
              }
            </div>
            ${
              pendingTasks.slice(0, 3).map((t) => {
                if (reschedulingTaskId === t.id) {
                  return `
                    <form class="list-row edit-row" data-dash-resched="${t.id}">
                      <span>Reagendar <strong>${escapeHtml(t.title)}</strong>:</span>
                      <input type="date" name="due_date" value="${todayStr}" required />
                      <input type="time" name="due_time" value="${t.due_time ? String(t.due_time).slice(0, 5) : '15:00'}" required />
                      <button type="submit" class="btn-primary btn-sm">Confirmar</button>
                      <button type="button" class="btn-ghost btn-sm" data-cancel-dash-resched>Cancelar</button>
                    </form>
                  `;
                }
                return `
                  <div class="list-row">
                    <div>
                      <strong>${escapeHtml(t.title)}</strong>
                      <span class="row-meta">${formatDateBR(t.due_date)}${t.due_time ? ` às ${String(t.due_time).slice(0, 5)}` : ''}</span>
                    </div>
                    <div class="row-actions">
                      <button type="button" class="btn-primary btn-sm" data-dash-done-task="${t.id}">Concluir</button>
                      <button type="button" class="btn-secondary btn-sm" data-dash-resched-btn="${t.id}">Reagendar</button>
                    </div>
                  </div>
                `;
              }).join('')
            }
          </div>
        </article>
      </section>

      <section class="entries-section" aria-labelledby="entries-heading">
        <div class="section-heading">
          <div>
            <p class="eyebrow">SUA JORNADA</p>
            <h2 id="entries-heading">Um dia de cada vez <span>✳</span></h2>
          </div>
          <span id="entry-count" class="entry-count">${store.routineEntries.length} ${store.routineEntries.length === 1 ? 'registro' : 'registros'}</span>
        </div>

        ${
          store.routineEntries.length === 0
            ? `<div id="status-message" class="status-message">Ainda não há registros. Que tal começar hoje?</div>`
            : `<div id="entries-list" class="entries-grid" aria-live="polite">
                ${store.routineEntries
                  .map((entry) => {
                    if (editingRoutineId === entry.id) {
                      return `
                        <form class="entry-card edit-routine-card" data-edit-routine="${entry.id}">
                          <select name="category" required>
                            <option value="treino" ${entry.category === 'treino' ? 'selected' : ''}>Movimento & treino</option>
                            <option value="alimentacao" ${entry.category === 'alimentacao' ? 'selected' : ''}>Alimentação</option>
                            <option value="bem-estar" ${entry.category === 'bem-estar' ? 'selected' : ''}>Bem-estar</option>
                          </select>
                          <input type="text" name="title" maxlength="100" value="${escapeHtml(entry.title)}" required />
                          <textarea name="notes" rows="2" maxlength="280">${escapeHtml(entry.notes || '')}</textarea>
                          <div class="row-actions">
                            <button type="submit" class="btn-primary btn-sm">Salvar</button>
                            <button type="button" class="btn-ghost btn-sm" data-cancel-routine>Cancelar</button>
                          </div>
                        </form>
                      `;
                    }
                    return `
                      <article class="entry-card">
                        <div class="entry-card-top">
                          <span class="category-pill category-${entry.category}">${CATEGORY_LABELS[entry.category] ?? 'Bem-estar'}</span>
                          <time datetime="${entry.created_at}">${dateFormatter.format(new Date(entry.created_at))}</time>
                        </div>
                        <h3>${escapeHtml(entry.title)}</h3>
                        ${entry.notes ? `<p>${escapeHtml(entry.notes)}</p>` : ''}
                        <div class="entry-card-actions">
                          <button type="button" class="btn-ghost btn-sm" data-edit-routine-btn="${entry.id}">Editar</button>
                          <button type="button" class="btn-danger-ghost btn-sm" data-del-routine="${entry.id}">Excluir</button>
                        </div>
                      </article>
                    `;
                  })
                  .join('')}
              </div>`
        }
      </section>

      <section id="registrar" class="form-section" aria-labelledby="form-heading">
        <div class="form-intro">
          <p class="eyebrow">MAIS UM PASSO SEU</p>
          <h2 id="form-heading">O que fez bem<br />para você hoje?</h2>
          <p>Registre uma escolha saudável. Cada pequena conquista conta.</p>
          <div class="form-doodle" aria-hidden="true">✳</div>
        </div>
        <form id="entry-form" class="entry-form">
          <label for="category">Categoria</label>
          <select id="category" name="category" required>
            <option value="treino">Movimento & treino</option>
            <option value="alimentacao">Alimentação</option>
            <option value="bem-estar">Bem-estar</option>
          </select>

          <label for="title">Seu hábito</label>
          <input id="title" name="title" type="text" maxlength="100" placeholder="Ex.: Caminhei por 30 minutos" required />

          <label for="notes">Um detalhe (opcional)</label>
          <textarea id="notes" name="notes" rows="3" maxlength="280" placeholder="Como você se sentiu?"></textarea>

          <button id="submit-button" type="submit">Guardar meu registro <span>→</span></button>
          <p id="form-feedback" class="form-feedback" role="status" aria-live="polite"></p>
        </form>
      </section>
    `;

    container.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => navigateTo(btn.dataset.nav));
    });

    container.querySelectorAll('[data-dash-water]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const ml = Number(btn.dataset.dashWater);
        try {
          await store.insertRow('water_logs', 'waterLogs', { amount_ml: ml, note: 'Atalho painel' });
          showToast(`+${ml} ml de água registrados!`);
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    container.querySelector('#dash-water-custom-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const amount_ml = Number(fd.get('amount_ml'));
      if (!amount_ml || amount_ml <= 0) return;
      try {
        await store.insertRow('water_logs', 'waterLogs', { amount_ml, note: 'Painel inicial' });
        showToast(`+${amount_ml} ml de água registrados!`);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    container.querySelector('#dash-profile-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const full_name = String(fd.get('full_name') || '').trim();
      if (!full_name) return;
      try {
        await store.saveProfile({ full_name });
        showToast('Nome do perfil atualizado!');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    container.querySelectorAll('[data-dash-done-task]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await store.updateRow('tasks', 'tasks', Number(btn.dataset.dashDoneTask), { status: 'concluida' });
          showToast('Tarefa concluída!');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    container.querySelectorAll('[data-dash-resched-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        reschedulingTaskId = Number(btn.dataset.dashReschedBtn);
        draw();
      });
    });

    container.querySelector('[data-cancel-dash-resched]')?.addEventListener('click', () => {
      reschedulingTaskId = null;
      draw();
    });

    container.querySelectorAll('[data-dash-resched]').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          await store.updateRow('tasks', 'tasks', Number(form.dataset.dashResched), {
            due_date: fd.get('due_date'),
            due_time: fd.get('due_time'),
            status: 'pendente',
          });
          reschedulingTaskId = null;
          showToast('Tarefa reagendada!');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    container.querySelector('#entry-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.target;
      const submitBtn = form.querySelector('#submit-button');
      const feedback = form.querySelector('#form-feedback');
      submitBtn.disabled = true;
      const fd = new FormData(form);
      try {
        await store.insertRow('routine_entries', 'routineEntries', {
          category: fd.get('category'),
          title: String(fd.get('title')).trim(),
          notes: String(fd.get('notes') || '').trim() || null,
        });
        form.reset();
        showToast('Registro salvo!');
      } catch (err) {
        feedback.textContent = `Não foi possível salvar: ${err.message}`;
        feedback.className = 'form-feedback form-error';
      } finally {
        submitBtn.disabled = false;
      }
    });

    container.querySelectorAll('[data-edit-routine-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingRoutineId = Number(btn.dataset.editRoutineBtn);
        draw();
      });
    });

    container.querySelector('[data-cancel-routine]')?.addEventListener('click', () => {
      editingRoutineId = null;
      draw();
    });

    container.querySelectorAll('[data-edit-routine]').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          await store.updateRow('routine_entries', 'routineEntries', Number(form.dataset.editRoutine), {
            category: fd.get('category'),
            title: String(fd.get('title')).trim(),
            notes: String(fd.get('notes') || '').trim() || null,
          });
          editingRoutineId = null;
          showToast('Hábito atualizado!');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    container.querySelectorAll('[data-del-routine]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await store.deleteRow('routine_entries', 'routineEntries', Number(btn.dataset.delRoutine));
          showToast('Hábito removido.');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  draw();
}
