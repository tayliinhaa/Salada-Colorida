import { store } from '../state/store.js';
import { toLocalDateString } from '../utils/calculations.js';
import { escapeHtml, formatDateBR, showToast, WEEKDAYS } from '../utils/dom.js';

export function renderWorkoutView(container) {
  let selectedSplitId = store.workoutSplits[0]?.id ?? null;
  let editingExerciseId = null;

  function draw() {
    const today = new Date();
    const todayWeekday = today.getDay();
    const todayStr = toLocalDateString(today);

    if (selectedSplitId && !store.workoutSplits.some((s) => s.id === selectedSplitId)) {
      selectedSplitId = store.workoutSplits[0]?.id ?? null;
    }
    if (!selectedSplitId && store.workoutSplits.length > 0) {
      selectedSplitId = store.workoutSplits[0].id;
    }

    const todaySplits = store.workoutSplits.filter((s) => Number(s.weekday) === todayWeekday);
    const activeSplit = store.workoutSplits.find((s) => s.id === selectedSplitId) || null;
    const activeExercises = activeSplit
      ? store.workoutExercises.filter((ex) => ex.split_id === activeSplit.id)
      : [];

    const weeklyGridHtml = WEEKDAYS.map((dayName, idx) => {
      const daySplits = store.workoutSplits.filter((s) => Number(s.weekday) === idx);
      return `
        <div class="week-day-col ${idx === todayWeekday ? 'today-col' : ''}">
          <div class="week-day-head">${dayName.slice(0, 3)} ${idx === todayWeekday ? '· Hoje' : ''}</div>
          ${
            daySplits.length === 0
              ? `<p class="empty-state compact">Descanso</p>`
              : daySplits
                  .map(
                    (s) => `
                      <button type="button" class="split-chip ${s.id === selectedSplitId ? 'active' : ''}" data-select-split="${s.id}">
                        <strong>${escapeHtml(s.name)}</strong>
                        <span>${String(s.scheduled_time || '18:00').slice(0, 5)}</span>
                      </button>
                    `,
                  )
                  .join('')
          }
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <section class="module-section">
        <div class="section-heading">
          <div>
            <p class="eyebrow"><span class="eyebrow-line"></span>PLANEJAMENTO DE ACADEMIA</p>
            <h2>Treinos & Exercícios <span>✳</span></h2>
          </div>
          <span class="entry-count">${store.workoutSplits.length} divisões cadastradas</span>
        </div>

        <article class="panel-card">
          <h3>Visão semanal dos treinos</h3>
          <div class="weekly-grid">${weeklyGridHtml}</div>
        </article>

        <div class="workout-two-col">
          <article class="panel-card">
            <h3>Nova divisão de treino</h3>
            <form id="split-form" class="inline-form">
              <label for="split-name">Nome da divisão</label>
              <input id="split-name" name="name" type="text" maxlength="100" placeholder="Ex.: Treino A — Superiores" required />
              <div class="form-row-2">
                <div>
                  <label for="split-weekday">Dia da semana</label>
                  <select id="split-weekday" name="weekday">
                    ${WEEKDAYS.map((d, idx) => `<option value="${idx}" ${idx === todayWeekday ? 'selected' : ''}>${d}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label for="split-time">Horário</label>
                  <input id="split-time" name="scheduled_time" type="time" value="18:00" required />
                </div>
              </div>
              <label for="split-notes">Observações</label>
              <input id="split-notes" name="notes" type="text" placeholder="Ex.: Foco em postura e cadência" />
              <button type="submit" class="btn-primary">Criar divisão de treino</button>
            </form>

            ${
              todaySplits.length > 0
                ? `<hr class="soft-divider" />
                   <h3>Treino de hoje (${WEEKDAYS[todayWeekday]})</h3>
                   ${todaySplits
                     .map((sp) => {
                       const exs = store.workoutExercises.filter((e) => e.split_id === sp.id);
                       const todayLog = store.workoutLogs.find(
                         (l) => l.log_date === todayStr && l.split_id === sp.id,
                       );
                       const doneIds = Array.isArray(todayLog?.completed_exercise_ids)
                         ? todayLog.completed_exercise_ids
                         : [];
                       return `
                         <div class="today-workout-box">
                           <div class="meal-group-head">
                             <h4>${escapeHtml(sp.name)} (${String(sp.scheduled_time || '18:00').slice(0, 5)})</h4>
                             <span class="status-pill status-${todayLog?.status || 'pendente'}">
                               ${todayLog ? (todayLog.status === 'concluido' ? 'Concluído' : todayLog.status === 'nao_realizado' ? 'Não realizado' : 'Parcial') : 'Programado'}
                             </span>
                           </div>
                           ${
                             exs.length === 0
                               ? `<p class="empty-state compact">Adicione exercícios à divisão selecionada ao lado.</p>`
                               : `<div class="exercise-check-list">
                                   ${exs
                                     .map(
                                       (ex) => `
                                         <label class="exercise-check-item">
                                           <input type="checkbox" data-toggle-ex="${ex.id}" data-split-id="${sp.id}" ${doneIds.includes(ex.id) ? 'checked' : ''} />
                                           <span><strong>${escapeHtml(ex.name)}</strong> · ${ex.sets}x${escapeHtml(ex.reps)} · ${ex.load_kg} kg · desc. ${ex.rest_seconds}s</span>
                                         </label>
                                       `,
                                     )
                                     .join('')}
                                 </div>`
                           }
                           <div class="row-actions wrap-actions">
                             <button type="button" class="btn-primary btn-sm" data-log-workout="concluido" data-split-id="${sp.id}">Marcar treino concluído</button>
                             <button type="button" class="btn-secondary btn-sm" data-log-workout="nao_realizado" data-split-id="${sp.id}">Registrar como não realizado</button>
                           </div>
                         </div>
                       `;
                     })
                     .join('')}`
                : ''
            }
          </article>

          <article class="panel-card">
            ${
              activeSplit
                ? `<div class="section-heading compact-heading">
                     <div>
                       <h3>Exercícios: ${escapeHtml(activeSplit.name)}</h3>
                       <p class="field-caption">${WEEKDAYS[activeSplit.weekday]} às ${String(activeSplit.scheduled_time || '18:00').slice(0, 5)}</p>
                     </div>
                     <button type="button" class="btn-danger-ghost btn-sm" data-del-split="${activeSplit.id}">Excluir divisão</button>
                   </div>
                   <form id="exercise-form" class="inline-form">
                     <label for="ex-name">Novo exercício</label>
                     <input id="ex-name" name="name" type="text" maxlength="120" placeholder="Ex.: Supino reto com halteres" required />
                     <div class="form-row-4">
                       <div><label>Séries</label><input name="sets" type="number" min="1" value="3" required /></div>
                       <div><label>Reps</label><input name="reps" type="text" value="10-12" required /></div>
                       <div><label>Carga (kg)</label><input name="load_kg" type="number" min="0" step="0.5" value="10" required /></div>
                       <div><label>Descanso (s)</label><input name="rest_seconds" type="number" min="0" step="5" value="60" required /></div>
                     </div>
                     <button type="submit" class="btn-secondary">Adicionar exercício</button>
                   </form>
                   <hr class="soft-divider" />
                   ${
                     activeExercises.length === 0
                       ? `<p class="empty-state compact">Nenhum exercício nesta divisão ainda.</p>`
                       : `<div class="list-stack">
                           ${activeExercises
                             .map((ex) => {
                               if (editingExerciseId === ex.id) {
                                 return `
                                   <form class="list-row edit-row" data-edit-ex="${ex.id}">
                                     <input type="text" name="name" value="${escapeHtml(ex.name)}" required />
                                     <input type="number" name="sets" min="1" value="${ex.sets}" required />
                                     <input type="text" name="reps" value="${escapeHtml(ex.reps)}" required />
                                     <input type="number" name="load_kg" min="0" step="0.5" value="${ex.load_kg}" required />
                                     <input type="number" name="rest_seconds" min="0" step="5" value="${ex.rest_seconds}" required />
                                     <button type="submit" class="btn-primary btn-sm">Salvar</button>
                                     <button type="button" class="btn-ghost btn-sm" data-cancel-ex>Cancelar</button>
                                   </form>
                                 `;
                               }
                               return `
                                 <div class="list-row">
                                   <div>
                                     <strong>${escapeHtml(ex.name)}</strong>
                                     <span class="row-meta">${ex.sets} séries × ${escapeHtml(ex.reps)} · Carga: ${ex.load_kg} kg · Descanso: ${ex.rest_seconds}s</span>
                                   </div>
                                   <div class="row-actions">
                                     <button type="button" class="btn-ghost btn-sm" data-edit-ex-btn="${ex.id}">Editar</button>
                                     <button type="button" class="btn-danger-ghost btn-sm" data-del-ex-btn="${ex.id}">Excluir</button>
                                   </div>
                                 </div>
                               `;
                             })
                             .join('')}
                         </div>`
                   }`
                : `<p class="empty-state">Crie ou selecione uma divisão de treino na visão semanal.</p>`
            }
          </article>
        </div>

        <article class="panel-card history-card">
          <h3>Histórico de treinos</h3>
          ${
            store.workoutLogs.length === 0
              ? `<p class="empty-state compact">Nenhum treino registrado no histórico ainda.</p>`
              : `<div class="list-stack">
                  ${store.workoutLogs
                    .slice(0, 20)
                    .map(
                      (l) => `
                        <div class="list-row">
                          <div>
                            <strong>${escapeHtml(l.split_name)}</strong>
                            <span class="status-pill status-${l.status}">${l.status === 'concluido' ? 'Concluído' : l.status === 'nao_realizado' ? 'Não realizado' : 'Parcial'}</span>
                            <span class="row-meta">${formatDateBR(l.log_date)}${l.notes ? ` · ${escapeHtml(l.notes)}` : ''}</span>
                          </div>
                          <button type="button" class="btn-danger-ghost btn-sm" data-del-wlog="${l.id}">Excluir</button>
                        </div>
                      `,
                    )
                    .join('')}
                </div>`
          }
        </article>
      </section>
    `;

    container.querySelectorAll('[data-select-split]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedSplitId = Number(btn.dataset.selectSplit);
        draw();
      });
    });

    container.querySelector('#split-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        const created = await store.insertRow(
          'workout_splits',
          'workoutSplits',
          {
            name: String(fd.get('name')).trim(),
            weekday: Number(fd.get('weekday')),
            scheduled_time: fd.get('scheduled_time'),
            notes: String(fd.get('notes') || '').trim() || null,
          },
          false,
        );
        selectedSplitId = created.id;
        showToast('Divisão de treino criada!');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    container.querySelector('[data-del-split]')?.addEventListener('click', async (e) => {
      const id = Number(e.target.dataset.delSplit);
      try {
        await store.deleteRow('workout_splits', 'workoutSplits', id);
        store.workoutExercises = store.workoutExercises.filter((ex) => ex.split_id !== id);
        selectedSplitId = store.workoutSplits[0]?.id ?? null;
        showToast('Divisão excluída.');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    container.querySelector('#exercise-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!activeSplit) return;
      const fd = new FormData(e.target);
      try {
        await store.insertRow(
          'workout_exercises',
          'workoutExercises',
          {
            split_id: activeSplit.id,
            name: String(fd.get('name')).trim(),
            sets: Number(fd.get('sets')),
            reps: String(fd.get('reps')).trim(),
            load_kg: Number(fd.get('load_kg')),
            rest_seconds: Number(fd.get('rest_seconds')),
            sort_order: activeExercises.length,
          },
          false,
        );
        showToast('Exercício adicionado!');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    container.querySelectorAll('[data-edit-ex-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingExerciseId = Number(btn.dataset.editExBtn);
        draw();
      });
    });

    container.querySelector('[data-cancel-ex]')?.addEventListener('click', () => {
      editingExerciseId = null;
      draw();
    });

    container.querySelectorAll('[data-edit-ex]').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = Number(form.dataset.editEx);
        const fd = new FormData(form);
        try {
          await store.updateRow('workout_exercises', 'workoutExercises', id, {
            name: String(fd.get('name')).trim(),
            sets: Number(fd.get('sets')),
            reps: String(fd.get('reps')).trim(),
            load_kg: Number(fd.get('load_kg')),
            rest_seconds: Number(fd.get('rest_seconds')),
          });
          editingExerciseId = null;
          showToast('Exercício atualizado!');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    container.querySelectorAll('[data-del-ex-btn]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await store.deleteRow('workout_exercises', 'workoutExercises', Number(btn.dataset.delExBtn));
          showToast('Exercício removido.');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    async function upsertWorkoutLog(splitId, status, toggledExerciseId = null) {
      const split = store.workoutSplits.find((s) => s.id === splitId);
      if (!split) return;
      const existing = store.workoutLogs.find((l) => l.log_date === todayStr && l.split_id === splitId);
      let completedIds = Array.isArray(existing?.completed_exercise_ids)
        ? [...existing.completed_exercise_ids]
        : [];
      if (toggledExerciseId !== null) {
        if (completedIds.includes(toggledExerciseId)) {
          completedIds = completedIds.filter((id) => id !== toggledExerciseId);
        } else {
          completedIds.push(toggledExerciseId);
        }
      }
      if (existing) {
        await store.updateRow('workout_logs', 'workoutLogs', existing.id, {
          status,
          completed_exercise_ids: completedIds,
        });
      } else {
        await store.insertRow('workout_logs', 'workoutLogs', {
          split_id: splitId,
          split_name: split.name,
          log_date: todayStr,
          status,
          completed_exercise_ids: completedIds,
        });
      }
    }

    container.querySelectorAll('[data-toggle-ex]').forEach((cb) => {
      cb.addEventListener('change', async () => {
        const exId = Number(cb.dataset.toggleEx);
        const spId = Number(cb.dataset.splitId);
        try {
          await upsertWorkoutLog(spId, 'parcial', exId);
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    container.querySelectorAll('[data-log-workout]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const status = btn.dataset.logWorkout;
        const spId = Number(btn.dataset.splitId);
        try {
          await upsertWorkoutLog(spId, status);
          showToast(
            status === 'concluido'
              ? 'Treino marcado como concluído!'
              : 'Treino registrado como não realizado (planejamento preservado).',
          );
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    container.querySelectorAll('[data-del-wlog]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await store.deleteRow('workout_logs', 'workoutLogs', Number(btn.dataset.delWlog));
          showToast('Registro de treino removido.');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  draw();
}
