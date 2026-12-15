import { store } from '../state/store.js';
import { summarizeHydration, toLocalDateString } from '../utils/calculations.js';
import { escapeHtml, formatDateBR, showToast } from '../utils/dom.js';

const QUICK_AMOUNTS = [100, 150, 200, 250, 300, 500];

export function renderHydrationView(container) {
  let historyRange = 'day'; // day | week | month
  let editingId = null;

  function draw() {
    const summary = summarizeHydration(store.waterLogs, store.profile.water_goal_ml);
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (summary.percent / 100) * circumference;

    const totalCups = Math.max(4, Math.min(16, Math.ceil(summary.goalMl / 250)));
    const filledCups = Math.min(totalCups, Math.floor(summary.todayMl / 250));
    const partialCup = Math.min(100, Math.round(((summary.todayMl % 250) / 250) * 100));

    const todayStr = toLocalDateString();
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 6);
    const weekStartStr = toLocalDateString(weekStart);
    const monthPrefix = todayStr.slice(0, 7);

    const filteredLogs = store.waterLogs.filter((log) => {
      const d = toLocalDateString(new Date(log.consumed_at));
      if (historyRange === 'day') return d === todayStr;
      if (historyRange === 'week') return d >= weekStartStr && d <= todayStr;
      return d.startsWith(monthPrefix);
    });

    const cupsHtml = Array.from({ length: totalCups }, (_, idx) => {
      let fill = 0;
      if (idx < filledCups) fill = 100;
      else if (idx === filledCups && summary.todayMl > 0) fill = partialCup;
      return `
        <div class="water-cup" title="Copo ${idx + 1} (250 ml)">
          <div class="water-cup-fill" style="height: ${fill}%"></div>
          <span>${fill === 100 ? '✓' : ''}</span>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <section class="module-section">
        <div class="section-heading">
          <div>
            <p class="eyebrow"><span class="eyebrow-line"></span>CONTROLE DE HIDRATAÇÃO</p>
            <h2>Minha hidratação <span>✳</span></h2>
          </div>
          <span class="entry-count">Meta individual: ${(summary.goalMl / 1000).toFixed(2).replace('.', ',')} L/dia</span>
        </div>

        <div class="hydration-grid">
          <article class="panel-card hydration-progress-card">
            <div class="ring-layout">
              <svg class="progress-ring" width="136" height="136" viewBox="0 0 136 136" aria-label="Progresso de hidratação">
                <circle class="ring-bg" cx="68" cy="68" r="${radius}" />
                <circle class="ring-fg" cx="68" cy="68" r="${radius}"
                  stroke-dasharray="${circumference}"
                  stroke-dashoffset="${offset}" />
                <text x="68" y="64" text-anchor="middle" class="ring-percent">${summary.percent}%</text>
                <text x="68" y="83" text-anchor="middle" class="ring-sub">da meta</text>
              </svg>
              <div class="ring-stats">
                <div class="stat-line"><span>Consumido hoje</span><strong>${summary.todayMl} ml</strong></div>
                <div class="stat-line"><span>Meta diária</span><strong>${summary.goalMl} ml</strong></div>
                <div class="stat-line"><span>Restante</span><strong>${summary.remainingMl} ml</strong></div>
              </div>
            </div>

            <div class="cups-wrap">
              <p class="field-caption">Copos preenchidos (referência visual de 250 ml):</p>
              <div class="cups-grid">${cupsHtml}</div>
            </div>

            <p class="disclaimer-note">
              A meta de água é individual e configurável conforme sua rotina. Este painel não substitui orientação médica.
            </p>
          </article>

          <article class="panel-card">
            <h3>Registro rápido de água</h3>
            <div class="quick-ml-grid">
              ${QUICK_AMOUNTS.map(
                (ml) => `<button type="button" class="btn-chip" data-quick-ml="${ml}">+ ${ml} ml</button>`,
              ).join('')}
            </div>

            <form id="custom-water-form" class="inline-form">
              <div class="form-row-2">
                <div>
                  <label for="water-custom-ml">Quantidade personalizada (ml)</label>
                  <input id="water-custom-ml" name="amount_ml" type="number" min="10" max="5000" placeholder="Ex.: 350" required />
                </div>
                <div>
                  <label for="water-custom-note">Momento / observação</label>
                  <input id="water-custom-note" name="note" type="text" maxlength="80" placeholder="Ex.: Antes do almoço" />
                </div>
              </div>
              <button type="submit" class="btn-primary">Registrar consumo</button>
            </form>

            <hr class="soft-divider" />

            <h3>Meta & Lembretes</h3>
            <form id="water-settings-form" class="inline-form">
              <div class="form-row-3">
                <div>
                  <label for="water-goal-val">Meta diária</label>
                  <input id="water-goal-val" name="goalVal" type="number" step="any" min="0.5" value="${store.profile.water_goal_ml}" required />
                </div>
                <div>
                  <label for="water-goal-unit">Unidade</label>
                  <select id="water-goal-unit" name="goalUnit">
                    <option value="ml" selected>ml</option>
                    <option value="l">Litros (L)</option>
                  </select>
                </div>
                <div>
                  <label for="water-interval">Intervalo lembrete (min)</label>
                  <input id="water-interval" name="interval" type="number" min="15" max="360" value="${store.profile.water_reminder_interval_min}" required />
                </div>
              </div>
              <div class="form-row-3">
                <div>
                  <label for="wake-time-input">Horário que acorda</label>
                  <input id="wake-time-input" name="wake_time" type="time" value="${String(store.profile.wake_time).slice(0, 5)}" required />
                </div>
                <div>
                  <label for="sleep-time-input">Horário que dorme</label>
                  <input id="sleep-time-input" name="sleep_time" type="time" value="${String(store.profile.sleep_time).slice(0, 5)}" required />
                </div>
                <div class="checkbox-field">
                  <label class="checkbox-label">
                    <input type="checkbox" name="reminder_enabled" ${store.profile.water_reminder_enabled ? 'checked' : ''} />
                    Ativar lembretes
                  </label>
                </div>
              </div>
              <button type="submit" class="btn-secondary">Salvar configurações</button>
            </form>
          </article>
        </div>

        <article class="panel-card history-card">
          <div class="section-heading compact-heading">
            <div>
              <h3>Histórico de hidratação</h3>
              <p class="field-caption">
                Hoje: <strong>${summary.todayMl} ml</strong> · Últimos 7 dias: <strong>${summary.weekMl} ml</strong> · Mês atual: <strong>${summary.monthMl} ml</strong>
              </p>
            </div>
            <div class="tab-group">
              <button type="button" class="tab-btn ${historyRange === 'day' ? 'active' : ''}" data-range="day">Dia</button>
              <button type="button" class="tab-btn ${historyRange === 'week' ? 'active' : ''}" data-range="week">Semana</button>
              <button type="button" class="tab-btn ${historyRange === 'month' ? 'active' : ''}" data-range="month">Mês</button>
            </div>
          </div>

          ${
            filteredLogs.length === 0
              ? `<p class="empty-state">Nenhum registro de água neste período.</p>`
              : `<div class="list-stack">
                  ${filteredLogs
                    .map((log) => {
                      const dt = new Date(log.consumed_at);
                      const timeStr = dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
                      const dateStr = formatDateBR(toLocalDateString(dt));
                      if (editingId === log.id) {
                        return `
                          <form class="list-row edit-row" data-edit-water="${log.id}">
                            <input type="number" name="amount_ml" min="10" max="5000" value="${log.amount_ml}" required />
                            <input type="text" name="note" value="${escapeHtml(log.note || '')}" placeholder="Observação" />
                            <button type="submit" class="btn-primary btn-sm">Salvar</button>
                            <button type="button" class="btn-ghost btn-sm" data-cancel-water>Cancelar</button>
                          </form>
                        `;
                      }
                      return `
                        <div class="list-row">
                          <div>
                            <strong>${log.amount_ml} ml</strong>
                            <span class="row-meta">${dateStr} às ${timeStr}${log.note ? ` · ${escapeHtml(log.note)}` : ''}</span>
                          </div>
                          <div class="row-actions">
                            <button type="button" class="btn-ghost btn-sm" data-edit-btn="${log.id}">Editar</button>
                            <button type="button" class="btn-danger-ghost btn-sm" data-del-btn="${log.id}">Excluir</button>
                          </div>
                        </div>
                      `;
                    })
                    .join('')}
                </div>`
          }
        </article>
      </section>
    `;

    container.querySelectorAll('[data-quick-ml]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const ml = Number(btn.dataset.quickMl);
        try {
          await store.insertRow('water_logs', 'waterLogs', { amount_ml: ml, note: 'Registro rápido' });
          showToast(`+${ml} ml registrados!`);
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    container.querySelector('#custom-water-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const amount_ml = Number(fd.get('amount_ml'));
      const note = String(fd.get('note') || '').trim() || null;
      if (!amount_ml || amount_ml <= 0) return;
      try {
        await store.insertRow('water_logs', 'waterLogs', { amount_ml, note });
        showToast(`+${amount_ml} ml registrados!`);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    container.querySelector('#water-settings-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const rawVal = Number(fd.get('goalVal'));
      const unit = fd.get('goalUnit');
      const water_goal_ml = Math.round(unit === 'l' ? rawVal * 1000 : rawVal);
      if (water_goal_ml < 500 || water_goal_ml > 10000) {
        showToast('A meta deve ficar entre 500 ml e 10.000 ml.', 'error');
        return;
      }
      const water_reminder_enabled = fd.get('reminder_enabled') === 'on';
      if (water_reminder_enabled && 'Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {});
      }
      try {
        await store.saveProfile({
          water_goal_ml,
          water_reminder_interval_min: Number(fd.get('interval')),
          wake_time: fd.get('wake_time'),
          sleep_time: fd.get('sleep_time'),
          water_reminder_enabled,
        });
        showToast('Configurações de hidratação salvas!');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    container.querySelectorAll('[data-range]').forEach((btn) => {
      btn.addEventListener('click', () => {
        historyRange = btn.dataset.range;
        draw();
      });
    });

    container.querySelectorAll('[data-edit-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingId = Number(btn.dataset.editBtn);
        draw();
      });
    });

    container.querySelector('[data-cancel-water]')?.addEventListener('click', () => {
      editingId = null;
      draw();
    });

    container.querySelectorAll('[data-edit-water]').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = Number(form.dataset.editWater);
        const fd = new FormData(form);
        try {
          await store.updateRow('water_logs', 'waterLogs', id, {
            amount_ml: Number(fd.get('amount_ml')),
            note: String(fd.get('note') || '').trim() || null,
          });
          editingId = null;
          showToast('Registro atualizado!');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    container.querySelectorAll('[data-del-btn]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await store.deleteRow('water_logs', 'waterLogs', Number(btn.dataset.delBtn));
          showToast('Registro removido.');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  draw();
}
