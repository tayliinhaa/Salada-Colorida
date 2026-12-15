import { store } from '../state/store.js';
import { buildDailyAgenda, toLocalDateString } from '../utils/calculations.js';
import { escapeHtml, formatDateBR, PRIORITY_LABELS, showToast, STATUS_LABELS, TASK_CATEGORIES, WEEKDAYS } from '../utils/dom.js';

export function renderRoutineView(container) {
  let selectedDate = toLocalDateString();
  let calendarMode = 'day'; // day | week | month
  let editingTaskId = null;
  let reschedulingTaskId = null;

  function getTasksForRange() {
    if (calendarMode === 'day') {
      return store.tasks.filter((t) => t.due_date === selectedDate);
    }
    if (calendarMode === 'week') {
      const base = new Date(`${selectedDate}T12:00:00`);
      const start = new Date(base);
      start.setDate(base.getDate() - base.getDay());
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      const startStr = toLocalDateString(start);
      const endStr = toLocalDateString(end);
      return store.tasks.filter((t) => t.due_date >= startStr && t.due_date <= endStr);
    }
    const monthPrefix = selectedDate.slice(0, 7);
    return store.tasks.filter((t) => t.due_date.startsWith(monthPrefix));
  }

  function renderMonthlyGrid() {
    const [year, month] = selectedDate.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const daysInMonth = new Date(year, month, 0).getDate();
    const startOffset = firstDay.getDay();
    const cells = [];

    for (let i = 0; i < startOffset; i += 1) {
      cells.push(`<div class="cal-cell cal-empty"></div>`);
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dayTasks = store.tasks.filter((t) => t.due_date === dateStr);
      const dayStudies = store.studyActivities.filter((a) => a.due_date === dateStr);
      const count = dayTasks.length + dayStudies.length;
      cells.push(`
        <button type="button" class="cal-cell ${dateStr === selectedDate ? 'cal-selected' : ''}" data-pick-date="${dateStr}">
          <span class="cal-day-num">${d}</span>
          ${count > 0 ? `<span class="cal-dot-count">${count} item${count > 1 ? 's' : ''}</span>` : ''}
        </button>
      `);
    }
    return `
      <div class="cal-weekdays">${WEEKDAYS.map((w) => `<span>${w.slice(0, 3)}</span>`).join('')}</div>
      <div class="cal-month-grid">${cells.join('')}</div>
    `;
  }

  function draw() {
    const agenda = buildDailyAgenda({
      dateStr: selectedDate,
      profile: store.profile,
      tasks: store.tasks,
      mealLogs: store.mealLogs,
      waterLogs: store.waterLogs,
      workoutSplits: store.workoutSplits,
      studySubjects: store.studySubjects,
      studyActivities: store.studyActivities,
    });

    const filteredTasks = getTasksForRange();

    container.innerHTML = `
      <section class="module-section">
        <div class="section-heading">
          <div>
            <p class="eyebrow"><span class="eyebrow-line"></span>ROTINA, TAREFAS & AGENDA CENTRAL</p>
            <h2>Visão geral da rotina <span>✳</span></h2>
          </div>
          <div class="date-filter-wrap">
            <input id="routine-date-picker" type="date" value="${selectedDate}" />
            <div class="tab-group">
              <button type="button" class="tab-btn ${calendarMode === 'day' ? 'active' : ''}" data-cal-mode="day">Dia</button>
              <button type="button" class="tab-btn ${calendarMode === 'week' ? 'active' : ''}" data-cal-mode="week">Semana</button>
              <button type="button" class="tab-btn ${calendarMode === 'month' ? 'active' : ''}" data-cal-mode="month">Mês</button>
            </div>
          </div>
        </div>

        ${
          agenda.conflicts.length > 0
            ? `<div class="alerts-banner">
                <div class="alert-box alert-danger">
                  <strong>Conflitos de horário detectados em ${formatDateBR(selectedDate)}:</strong>
                  <ul>
                    ${agenda.conflicts.map((c) => `<li>${escapeHtml(c.message)}</li>`).join('')}
                  </ul>
                </div>
              </div>`
            : ''
        }

        ${calendarMode === 'month' ? `<article class="panel-card">${renderMonthlyGrid()}</article>` : ''}

        <div class="workout-two-col">
          <article class="panel-card">
            <h3>Nova tarefa na rotina</h3>
            <form id="task-form" class="inline-form">
              <label for="task-title">Nome da tarefa</label>
              <input id="task-title" name="title" type="text" maxlength="140" placeholder="Ex.: Organizar compras da semana" required />

              <label for="task-desc">Descrição (opcional)</label>
              <textarea id="task-desc" name="description" rows="2" placeholder="Detalhes da atividade"></textarea>

              <div class="form-row-3">
                <div>
                  <label for="task-date">Data</label>
                  <input id="task-date" name="due_date" type="date" value="${selectedDate}" required />
                </div>
                <div>
                  <label for="task-time">Horário</label>
                  <input id="task-time" name="due_time" type="time" value="09:00" />
                </div>
                <div>
                  <label for="task-dur">Duração (min)</label>
                  <input id="task-dur" name="duration_min" type="number" min="5" max="720" value="45" required />
                </div>
              </div>

              <div class="form-row-3">
                <div>
                  <label for="task-cat">Categoria</label>
                  <select id="task-cat" name="category">
                    ${Object.entries(TASK_CATEGORIES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label for="task-prio">Prioridade</label>
                  <select id="task-prio" name="priority">
                    <option value="alta">Alta</option>
                    <option value="media" selected>Média</option>
                    <option value="baixa">Baixa</option>
                  </select>
                </div>
                <div>
                  <label for="task-rec">Recorrência</label>
                  <select id="task-rec" name="recurrence">
                    <option value="nenhuma">Única</option>
                    <option value="diaria">Diária</option>
                    <option value="semanal">Semanal</option>
                    <option value="mensal">Mensal</option>
                  </select>
                </div>
              </div>

              <button type="submit" class="btn-primary">Adicionar tarefa</button>
            </form>

            <hr class="soft-divider" />
            <h3>Tarefas (${calendarMode === 'day' ? 'Dia' : calendarMode === 'week' ? 'Semana' : 'Mês'})</h3>
            ${
              filteredTasks.length === 0
                ? `<p class="empty-state compact">Nenhuma tarefa neste período.</p>`
                : `<div class="list-stack">
                    ${filteredTasks
                      .map((t) => {
                        if (editingTaskId === t.id) {
                          return `
                            <form class="list-row edit-row" data-edit-task="${t.id}">
                              <input type="text" name="title" value="${escapeHtml(t.title)}" required />
                              <input type="date" name="due_date" value="${t.due_date}" required />
                              <input type="time" name="due_time" value="${t.due_time ? String(t.due_time).slice(0, 5) : ''}" />
                              <select name="status">
                                ${Object.entries(STATUS_LABELS).map(([k, v]) => `<option value="${k}" ${t.status === k ? 'selected' : ''}>${v}</option>`).join('')}
                              </select>
                              <button type="submit" class="btn-primary btn-sm">Salvar</button>
                              <button type="button" class="btn-ghost btn-sm" data-cancel-task>Cancelar</button>
                            </form>
                          `;
                        }
                        if (reschedulingTaskId === t.id) {
                          return `
                            <form class="list-row edit-row" data-resched-task="${t.id}">
                              <span>Reagendar <strong>${escapeHtml(t.title)}</strong>:</span>
                              <input type="date" name="due_date" value="${t.due_date}" required />
                              <input type="time" name="due_time" value="${t.due_time ? String(t.due_time).slice(0, 5) : '10:00'}" required />
                              <button type="submit" class="btn-primary btn-sm">Confirmar novo horário</button>
                              <button type="button" class="btn-ghost btn-sm" data-cancel-resched>Cancelar</button>
                            </form>
                          `;
                        }
                        return `
                          <div class="list-row">
                            <div>
                              <strong>${escapeHtml(t.title)}</strong>
                              <span class="category-pill">${TASK_CATEGORIES[t.category] || t.category}</span>
                              <span class="priority-pill prio-${t.priority}">${PRIORITY_LABELS[t.priority]}</span>
                              <span class="row-meta">
                                ${formatDateBR(t.due_date)}${t.due_time ? ` às ${String(t.due_time).slice(0, 5)}` : ''} · ${STATUS_LABELS[t.status]}${t.recurrence !== 'nenhuma' ? ` · ${t.recurrence}` : ''}
                              </span>
                            </div>
                            <div class="row-actions wrap-actions">
                              ${
                                t.status !== 'concluida'
                                  ? `<button type="button" class="btn-primary btn-sm" data-done-task="${t.id}">Concluir</button>
                                     <button type="button" class="btn-secondary btn-sm" data-resched-btn="${t.id}">Reagendar</button>`
                                  : ''
                              }
                              <button type="button" class="btn-ghost btn-sm" data-edit-task-btn="${t.id}">Editar</button>
                              <button type="button" class="btn-danger-ghost btn-sm" data-del-task="${t.id}">Excluir</button>
                            </div>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>`
            }
          </article>

          <article class="panel-card">
            <h3>Agenda central cronológica (${formatDateBR(selectedDate)})</h3>
            <p class="field-caption">Reúne acordar, refeições, água, academia, aulas, entregas e tarefas.</p>

            <div class="timeline-list">
              ${agenda.items
                .map(
                  (item) => `
                    <div class="timeline-item kind-${item.kind}">
                      <span class="timeline-time">${item.timeLabel}</span>
                      <div class="timeline-body">
                        <div class="timeline-top">
                          <strong>${escapeHtml(item.title)}</strong>
                          <span class="category-pill">${escapeHtml(item.kindLabel)}</span>
                        </div>
                        ${item.description ? `<p>${escapeHtml(item.description)}</p>` : ''}
                      </div>
                    </div>
                  `,
                )
                .join('')}
            </div>

            <hr class="soft-divider" />
            <h4>Horários livres identificados</h4>
            ${
              agenda.freeSlots.length === 0
                ? `<p class="empty-state compact">Nenhum intervalo livre maior que 20 min encontrado.</p>`
                : `<div class="free-slots-wrap">
                    ${agenda.freeSlots.map((slot) => `<span class="free-slot-chip">${slot.label}</span>`).join('')}
                  </div>`
            }
          </article>
        </div>
      </section>
    `;

    container.querySelector('#routine-date-picker')?.addEventListener('change', (e) => {
      selectedDate = e.target.value || toLocalDateString();
      draw();
    });

    container.querySelectorAll('[data-cal-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        calendarMode = btn.dataset.calMode;
        draw();
      });
    });

    container.querySelectorAll('[data-pick-date]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedDate = btn.dataset.pickDate;
        calendarMode = 'day';
        draw();
      });
    });

    container.querySelector('#task-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await store.insertRow(
          'tasks',
          'tasks',
          {
            title: String(fd.get('title')).trim(),
            description: String(fd.get('description') || '').trim() || null,
            due_date: fd.get('due_date'),
            due_time: fd.get('due_time') || null,
            duration_min: Number(fd.get('duration_min') || 45),
            category: fd.get('category'),
            priority: fd.get('priority'),
            recurrence: fd.get('recurrence'),
            status: 'pendente',
          },
          false,
        );
        showToast('Tarefa adicionada à rotina!');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    container.querySelectorAll('[data-done-task]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await store.updateRow('tasks', 'tasks', Number(btn.dataset.doneTask), { status: 'concluida' });
          showToast('Tarefa concluída!');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    container.querySelectorAll('[data-edit-task-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingTaskId = Number(btn.dataset.editTaskBtn);
        reschedulingTaskId = null;
        draw();
      });
    });

    container.querySelector('[data-cancel-task]')?.addEventListener('click', () => {
      editingTaskId = null;
      draw();
    });

    container.querySelectorAll('[data-edit-task]').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          await store.updateRow('tasks', 'tasks', Number(form.dataset.editTask), {
            title: String(fd.get('title')).trim(),
            due_date: fd.get('due_date'),
            due_time: fd.get('due_time') || null,
            status: fd.get('status'),
          });
          editingTaskId = null;
          showToast('Tarefa atualizada!');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    container.querySelectorAll('[data-resched-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        reschedulingTaskId = Number(btn.dataset.reschedBtn);
        editingTaskId = null;
        draw();
      });
    });

    container.querySelector('[data-cancel-resched]')?.addEventListener('click', () => {
      reschedulingTaskId = null;
      draw();
    });

    container.querySelectorAll('[data-resched-task]').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          await store.updateRow('tasks', 'tasks', Number(form.dataset.reschedTask), {
            due_date: fd.get('due_date'),
            due_time: fd.get('due_time'),
            status: 'pendente',
          });
          reschedulingTaskId = null;
          showToast('Tarefa reagendada para o novo horário!');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    container.querySelectorAll('[data-del-task]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await store.deleteRow('tasks', 'tasks', Number(btn.dataset.delTask));
          showToast('Tarefa excluída.');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  draw();
}
