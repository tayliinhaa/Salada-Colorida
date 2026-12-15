import { store } from '../state/store.js';
import { toLocalDateString } from '../utils/calculations.js';
import { escapeHtml, formatDateBR, PRIORITY_LABELS, showToast, STATUS_LABELS, STUDY_TYPE_LABELS, WEEKDAYS } from '../utils/dom.js';

export function renderStudiesView(container) {
  let editingActivityId = null;

  function draw() {
    const todayStr = toLocalDateString();
    const soonDate = new Date();
    soonDate.setDate(soonDate.getDate() + 3);
    const soonStr = toLocalDateString(soonDate);

    const overdue = store.studyActivities.filter(
      (a) => a.status !== 'concluida' && a.due_date < todayStr,
    );
    const upcoming = store.studyActivities.filter(
      (a) => a.status !== 'concluida' && a.due_date >= todayStr && a.due_date <= soonStr,
    );

    container.innerHTML = `
      <section class="module-section">
        <div class="section-heading">
          <div>
            <p class="eyebrow"><span class="eyebrow-line"></span>FACULDADE & ESTUDOS</p>
            <h2>Disciplinas, provas & entregas <span>✳</span></h2>
          </div>
          <span class="entry-count">${overdue.length} atrasadas · ${upcoming.length} próximas</span>
        </div>

        ${
          overdue.length > 0 || upcoming.length > 0
            ? `<div class="alerts-banner">
                ${
                  overdue.length > 0
                    ? `<div class="alert-box alert-danger">
                        <strong>Atividades atrasadas (${overdue.length}):</strong>
                        ${overdue.map((a) => `${escapeHtml(a.subject_name)} — ${escapeHtml(a.title)} (${formatDateBR(a.due_date)})`).join(' · ')}
                      </div>`
                    : ''
                }
                ${
                  upcoming.length > 0
                    ? `<div class="alert-box alert-warn">
                        <strong>Próximas do vencimento (até 3 dias):</strong>
                        ${upcoming.map((a) => `${escapeHtml(a.subject_name)} — ${escapeHtml(a.title)} (${formatDateBR(a.due_date)})`).join(' · ')}
                      </div>`
                    : ''
                }
              </div>`
            : ''
        }

        <div class="workout-two-col">
          <article class="panel-card">
            <h3>Cadastrar disciplina / aula</h3>
            <form id="subject-form" class="inline-form">
              <label for="subj-name">Nome da disciplina</label>
              <input id="subj-name" name="name" type="text" maxlength="120" placeholder="Ex.: Anatomia Humana" required />
              <div class="form-row-3">
                <div>
                  <label for="subj-weekday">Dia da aula</label>
                  <select id="subj-weekday" name="weekday">
                    <option value="">Sem dia fixo</option>
                    ${WEEKDAYS.map((d, idx) => `<option value="${idx}">${d}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label for="subj-time">Horário</label>
                  <input id="subj-time" name="class_time" type="time" value="19:00" />
                </div>
                <div>
                  <label for="subj-dur">Duração (min)</label>
                  <input id="subj-dur" name="duration_min" type="number" min="15" max="480" value="90" />
                </div>
              </div>
              <label for="subj-prof">Professor(a) (opcional)</label>
              <input id="subj-prof" name="professor" type="text" placeholder="Ex.: Prof. Helena" />
              <button type="submit" class="btn-secondary">Salvar disciplina</button>
            </form>

            <hr class="soft-divider" />
            <h3>Minhas disciplinas (${store.studySubjects.length})</h3>
            ${
              store.studySubjects.length === 0
                ? `<p class="empty-state compact">Nenhuma disciplina cadastrada.</p>`
                : `<div class="list-stack">
                    ${store.studySubjects
                      .map(
                        (s) => `
                          <div class="list-row">
                            <div>
                              <strong>${escapeHtml(s.name)}</strong>
                              <span class="row-meta">
                                ${s.weekday !== null && s.weekday !== undefined ? `${WEEKDAYS[s.weekday]} às ${String(s.class_time || '19:00').slice(0, 5)}` : 'Horário flexível'}
                                ${s.professor ? ` · ${escapeHtml(s.professor)}` : ''}
                              </span>
                            </div>
                            <button type="button" class="btn-danger-ghost btn-sm" data-del-subj="${s.id}">Excluir</button>
                          </div>
                        `,
                      )
                      .join('')}
                  </div>`
            }
          </article>

          <article class="panel-card">
            <h3>Nova atividade acadêmica (trabalho, prova, leitura)</h3>
            <form id="study-activity-form" class="inline-form">
              <div class="form-row-2">
                <div>
                  <label for="sa-subject">Disciplina</label>
                  <input id="sa-subject" name="subject_name" list="subjects-datalist" placeholder="Ex.: Cálculo I" required />
                  <datalist id="subjects-datalist">
                    ${store.studySubjects.map((s) => `<option value="${escapeHtml(s.name)}"></option>`).join('')}
                  </datalist>
                </div>
                <div>
                  <label for="sa-type">Tipo</label>
                  <select id="sa-type" name="activity_type">
                    ${Object.entries(STUDY_TYPE_LABELS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}
                  </select>
                </div>
              </div>

              <label for="sa-title">Título</label>
              <input id="sa-title" name="title" type="text" maxlength="140" placeholder="Ex.: Entrega do seminário" required />

              <label for="sa-desc">Descrição</label>
              <textarea id="sa-desc" name="description" rows="2" placeholder="Conteúdo, capítulos ou observações"></textarea>

              <div class="form-row-3">
                <div>
                  <label for="sa-date">Data de entrega / prova</label>
                  <input id="sa-date" name="due_date" type="date" value="${todayStr}" required />
                </div>
                <div>
                  <label for="sa-time">Horário</label>
                  <input id="sa-time" name="due_time" type="time" value="23:59" />
                </div>
                <div>
                  <label for="sa-prio">Prioridade</label>
                  <select id="sa-prio" name="priority">
                    <option value="alta">Alta</option>
                    <option value="media" selected>Média</option>
                    <option value="baixa">Baixa</option>
                  </select>
                </div>
              </div>
              <button type="submit" class="btn-primary">Cadastrar atividade</button>
            </form>

            <hr class="soft-divider" />
            <h3>Lista de atividades (${store.studyActivities.length})</h3>
            ${
              store.studyActivities.length === 0
                ? `<p class="empty-state compact">Nenhuma atividade cadastrada.</p>`
                : `<div class="list-stack">
                    ${store.studyActivities
                      .map((act) => {
                        const isOverdue = act.status !== 'concluida' && act.due_date < todayStr;
                        if (editingActivityId === act.id) {
                          return `
                            <form class="list-row edit-row" data-edit-sa="${act.id}">
                              <input type="text" name="title" value="${escapeHtml(act.title)}" required />
                              <input type="date" name="due_date" value="${act.due_date}" required />
                              <select name="status">
                                <option value="pendente" ${act.status === 'pendente' ? 'selected' : ''}>Pendente</option>
                                <option value="em_andamento" ${act.status === 'em_andamento' ? 'selected' : ''}>Em andamento</option>
                                <option value="concluida" ${act.status === 'concluida' ? 'selected' : ''}>Concluída</option>
                              </select>
                              <button type="submit" class="btn-primary btn-sm">Salvar</button>
                              <button type="button" class="btn-ghost btn-sm" data-cancel-sa>Cancelar</button>
                            </form>
                          `;
                        }
                        return `
                          <div class="list-row ${isOverdue ? 'row-overdue' : ''}">
                            <div>
                              <strong>${escapeHtml(act.title)}</strong>
                              <span class="category-pill">${STUDY_TYPE_LABELS[act.activity_type] || act.activity_type}</span>
                              <span class="priority-pill prio-${act.priority}">${PRIORITY_LABELS[act.priority]}</span>
                              ${isOverdue ? `<span class="badge-alert">Atrasada</span>` : ''}
                              <span class="row-meta">${escapeHtml(act.subject_name)} · ${formatDateBR(act.due_date)}${act.due_time ? ` às ${String(act.due_time).slice(0, 5)}` : ''} · ${STATUS_LABELS[act.status]}</span>
                            </div>
                            <div class="row-actions">
                              ${
                                act.status !== 'concluida'
                                  ? `<button type="button" class="btn-primary btn-sm" data-done-sa="${act.id}">Concluir</button>`
                                  : ''
                              }
                              <button type="button" class="btn-ghost btn-sm" data-edit-sa-btn="${act.id}">Editar</button>
                              <button type="button" class="btn-danger-ghost btn-sm" data-del-sa="${act.id}">Excluir</button>
                            </div>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>`
            }
          </article>
        </div>
      </section>
    `;

    container.querySelector('#subject-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const weekdayVal = fd.get('weekday');
      try {
        await store.insertRow(
          'study_subjects',
          'studySubjects',
          {
            name: String(fd.get('name')).trim(),
            weekday: weekdayVal === '' ? null : Number(weekdayVal),
            class_time: fd.get('class_time') || null,
            duration_min: Number(fd.get('duration_min') || 90),
            professor: String(fd.get('professor') || '').trim() || null,
          },
          false,
        );
        showToast('Disciplina cadastrada!');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    container.querySelectorAll('[data-del-subj]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await store.deleteRow('study_subjects', 'studySubjects', Number(btn.dataset.delSubj));
          showToast('Disciplina removida.');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    container.querySelector('#study-activity-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const subjName = String(fd.get('subject_name')).trim();
      const matched = store.studySubjects.find(
        (s) => s.name.toLowerCase() === subjName.toLowerCase(),
      );
      try {
        await store.insertRow(
          'study_activities',
          'studyActivities',
          {
            subject_id: matched?.id ?? null,
            subject_name: subjName,
            activity_type: fd.get('activity_type'),
            title: String(fd.get('title')).trim(),
            description: String(fd.get('description') || '').trim() || null,
            due_date: fd.get('due_date'),
            due_time: fd.get('due_time') || null,
            priority: fd.get('priority'),
            status: 'pendente',
          },
          false,
        );
        showToast('Atividade acadêmica cadastrada!');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    container.querySelectorAll('[data-done-sa]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await store.updateRow('study_activities', 'studyActivities', Number(btn.dataset.doneSa), {
            status: 'concluida',
          });
          showToast('Atividade concluída!');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    container.querySelectorAll('[data-edit-sa-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingActivityId = Number(btn.dataset.editSaBtn);
        draw();
      });
    });

    container.querySelector('[data-cancel-sa]')?.addEventListener('click', () => {
      editingActivityId = null;
      draw();
    });

    container.querySelectorAll('[data-edit-sa]').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          await store.updateRow('study_activities', 'studyActivities', Number(form.dataset.editSa), {
            title: String(fd.get('title')).trim(),
            due_date: fd.get('due_date'),
            status: fd.get('status'),
          });
          editingActivityId = null;
          showToast('Atividade atualizada!');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    container.querySelectorAll('[data-del-sa]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await store.deleteRow('study_activities', 'studyActivities', Number(btn.dataset.delSa));
          showToast('Atividade removida.');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  draw();
}
