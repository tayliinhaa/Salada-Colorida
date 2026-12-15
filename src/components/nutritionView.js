import { FOODS_DATABASE } from '../data/foodsTacoTbca.js';
import { store } from '../state/store.js';
import { calculateNutritionForGrams, summarizeMeals, toLocalDateString } from '../utils/calculations.js';
import { escapeHtml, formatDateBR, MEAL_LABELS, showToast } from '../utils/dom.js';

export function renderNutritionView(container) {
  let selectedDate = toLocalDateString();
  let searchQuery = '';
  let selectedFood = FOODS_DATABASE[0];
  let gramsInput = 100;
  let editingMealId = null;

  function getCombinedFoods() {
    const customMapped = store.customFoods.map((f) => ({
      id: `custom-${f.id}`,
      rawId: f.id,
      name: f.name,
      calories: Number(f.calories_per_100g),
      protein: Number(f.protein_per_100g),
      carbs: Number(f.carbs_per_100g),
      fat: Number(f.fat_per_100g),
      source: f.source,
    }));
    return [...customMapped, ...FOODS_DATABASE];
  }

  function renderMacroChart(totals) {
    const pCal = totals.protein_g * 4;
    const cCal = totals.carbs_g * 4;
    const fCal = totals.fat_g * 9;
    const totalMacroCal = pCal + cCal + fCal;

    const pGoal = Number(store.profile.protein_goal_g || 120);
    const cGoal = Number(store.profile.carbs_goal_g || 220);
    const fGoal = Number(store.profile.fat_goal_g || 65);

    const pPct = totalMacroCal > 0 ? Math.round((pCal / totalMacroCal) * 100) : 0;
    const cPct = totalMacroCal > 0 ? Math.round((cCal / totalMacroCal) * 100) : 0;
    const fPct = totalMacroCal > 0 ? Math.max(0, 100 - pPct - cPct) : 0;

    return `
      <div class="macro-chart-wrap">
        <div class="macro-stacked-bar" aria-label="Proporção calórica dos macronutrientes">
          <div class="macro-seg seg-protein" style="width:${pPct}%" title="Proteínas ${pPct}%"></div>
          <div class="macro-seg seg-carbs" style="width:${cPct}%" title="Carboidratos ${cPct}%"></div>
          <div class="macro-seg seg-fat" style="width:${fPct}%" title="Gorduras ${fPct}%"></div>
        </div>
        <div class="macro-bars-grid">
          <div class="macro-bar-item">
            <div class="macro-bar-head"><span>Proteínas (${pPct}%)</span><strong>${totals.protein_g.toFixed(1)}g / ${pGoal}g</strong></div>
            <div class="progress-track"><div class="progress-fill fill-protein" style="width:${Math.min(100, (totals.protein_g / pGoal) * 100)}%"></div></div>
          </div>
          <div class="macro-bar-item">
            <div class="macro-bar-head"><span>Carboidratos (${cPct}%)</span><strong>${totals.carbs_g.toFixed(1)}g / ${cGoal}g</strong></div>
            <div class="progress-track"><div class="progress-fill fill-carbs" style="width:${Math.min(100, (totals.carbs_g / cGoal) * 100)}%"></div></div>
          </div>
          <div class="macro-bar-item">
            <div class="macro-bar-head"><span>Gorduras (${fPct}%)</span><strong>${totals.fat_g.toFixed(1)}g / ${fGoal}g</strong></div>
            <div class="progress-track"><div class="progress-fill fill-fat" style="width:${Math.min(100, (totals.fat_g / fGoal) * 100)}%"></div></div>
          </div>
        </div>
      </div>
    `;
  }

  function draw() {
    const allFoods = getCombinedFoods();
    const filteredFoods = allFoods.filter((f) =>
      f.name.toLowerCase().includes(searchQuery.trim().toLowerCase()),
    );
    if (!allFoods.some((f) => f.id === selectedFood?.id) && allFoods.length > 0) {
      selectedFood = allFoods[0];
    }

    const dayMeals = store.mealLogs.filter((m) => m.meal_date === selectedDate);
    const totals = summarizeMeals(dayMeals);
    const calorieGoal = Number(store.profile.calorie_goal || 2000);
    const remainingCalories = Math.max(0, Math.round(calorieGoal - totals.calories));
    const calPct = Math.min(100, Math.round((totals.calories / calorieGoal) * 100));

    const preview = selectedFood
      ? calculateNutritionForGrams(selectedFood, gramsInput || 0)
      : { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 };

    const mealGroupsHtml = Object.entries(MEAL_LABELS)
      .map(([typeKey, label]) => {
        const items = dayMeals.filter((m) => m.meal_type === typeKey);
        const sub = summarizeMeals(items);
        return `
          <div class="meal-group">
            <div class="meal-group-head">
              <h4>${label}</h4>
              <span>${Math.round(sub.calories)} kcal · P ${sub.protein_g.toFixed(1)}g · C ${sub.carbs_g.toFixed(1)}g · G ${sub.fat_g.toFixed(1)}g</span>
            </div>
            ${
              items.length === 0
                ? `<p class="empty-state compact">Sem itens registrados nesta refeição.</p>`
                : `<div class="list-stack">
                    ${items
                      .map((item) => {
                        if (editingMealId === item.id) {
                          return `
                            <form class="list-row edit-row" data-edit-meal="${item.id}">
                              <span>${escapeHtml(item.food_name)}</span>
                              <input type="number" name="grams" min="1" step="1" value="${item.grams}" required />
                              <input type="time" name="meal_time" value="${String(item.meal_time).slice(0, 5)}" required />
                              <button type="submit" class="btn-primary btn-sm">Salvar</button>
                              <button type="button" class="btn-ghost btn-sm" data-cancel-meal>Cancelar</button>
                            </form>
                          `;
                        }
                        return `
                          <div class="list-row">
                            <div>
                              <strong>${escapeHtml(item.food_name)}</strong>
                              <span class="badge-source source-${item.source.toLowerCase()}">${item.source}</span>
                              <span class="row-meta">${item.grams}g · ${Math.round(item.calories)} kcal · P ${item.protein_g}g · C ${item.carbs_g}g · G ${item.fat_g}g · ${String(item.meal_time).slice(0, 5)}</span>
                            </div>
                            <div class="row-actions">
                              <button type="button" class="btn-ghost btn-sm" data-edit-meal-btn="${item.id}">Editar</button>
                              <button type="button" class="btn-danger-ghost btn-sm" data-del-meal-btn="${item.id}">Excluir</button>
                            </div>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>`
            }
          </div>
        `;
      })
      .join('');

    container.innerHTML = `
      <section class="module-section">
        <div class="section-heading">
          <div>
            <p class="eyebrow"><span class="eyebrow-line"></span>ALIMENTAÇÃO · BASE TACO & TBCA</p>
            <h2>Diário alimentar <span>✳</span></h2>
          </div>
          <div class="date-filter-wrap">
            <label for="meal-date-filter">Consultar dia:</label>
            <input id="meal-date-filter" type="date" value="${selectedDate}" />
          </div>
        </div>

        <div class="nutrition-summary-grid">
          <article class="panel-card">
            <h3>Resumo calórico (${formatDateBR(selectedDate)})</h3>
            <div class="stat-line"><span>Consumido</span><strong>${Math.round(totals.calories)} kcal</strong></div>
            <div class="stat-line"><span>Meta diária</span><strong>${calorieGoal} kcal</strong></div>
            <div class="stat-line"><span>Restante</span><strong>${remainingCalories} kcal</strong></div>
            <div class="progress-track large-track">
              <div class="progress-fill" style="width:${calPct}%"></div>
            </div>
            <p class="field-caption">${calPct}% da meta calórica diária.</p>

            <form id="nutrition-goals-form" class="inline-form compact-goals">
              <div class="form-row-4">
                <div><label>Meta kcal</label><input name="calorie_goal" type="number" min="800" max="8000" value="${calorieGoal}" required /></div>
                <div><label>Prot (g)</label><input name="protein_goal_g" type="number" min="10" max="500" value="${store.profile.protein_goal_g}" required /></div>
                <div><label>Carb (g)</label><input name="carbs_goal_g" type="number" min="10" max="800" value="${store.profile.carbs_goal_g}" required /></div>
                <div><label>Gord (g)</label><input name="fat_goal_g" type="number" min="10" max="400" value="${store.profile.fat_goal_g}" required /></div>
              </div>
              <button type="submit" class="btn-secondary btn-sm">Atualizar metas nutricionais</button>
            </form>
          </article>

          <article class="panel-card">
            <h3>Macronutrientes do dia</h3>
            ${renderMacroChart(totals)}
          </article>
        </div>

        <div class="nutrition-work-grid">
          <article class="panel-card">
            <h3>Registrar alimento por gramas</h3>
            <div class="inline-form">
              <label for="food-search">Buscar na base TACO / TBCA ou meus alimentos</label>
              <input id="food-search" type="search" value="${escapeHtml(searchQuery)}" placeholder="Ex.: frango, arroz, aveia, banana..." />
            </div>

            <form id="add-meal-form" class="inline-form">
              <label for="food-select">Alimento (${filteredFoods.length} encontrados)</label>
              <select id="food-select" name="food_id" required>
                ${filteredFoods
                  .map(
                    (f) =>
                      `<option value="${f.id}" ${selectedFood?.id === f.id ? 'selected' : ''}>${escapeHtml(f.name)} (${f.calories} kcal/100g · ${f.source})</option>`,
                  )
                  .join('')}
              </select>

              <div class="form-row-3">
                <div>
                  <label for="meal-grams">Quantidade (g)</label>
                  <input id="meal-grams" name="grams" type="number" min="1" step="1" value="${gramsInput}" required />
                </div>
                <div>
                  <label for="meal-type">Refeição</label>
                  <select id="meal-type" name="meal_type">
                    ${Object.entries(MEAL_LABELS)
                      .map(([k, v]) => `<option value="${k}">${v}</option>`)
                      .join('')}
                  </select>
                </div>
                <div>
                  <label for="meal-time">Horário</label>
                  <input id="meal-time" name="meal_time" type="time" value="12:00" required />
                </div>
              </div>

              <div id="nutrition-preview" class="nutrition-preview-box">
                <span>Cálculo automático (${gramsInput}g):</span>
                <strong>${preview.calories} kcal</strong> · P ${preview.protein_g}g · C ${preview.carbs_g}g · G ${preview.fat_g}g
                <span class="badge-source source-${(selectedFood?.source || 'taco').toLowerCase()}">${selectedFood?.source || 'TACO'}</span>
              </div>

              <button type="submit" class="btn-primary">Adicionar à refeição</button>
            </form>
          </article>

          <article class="panel-card">
            <h3>Cadastrar alimento personalizado</h3>
            <p class="field-caption">Não inventamos dados: informe os valores por 100g e indique se são manuais (rótulo) ou estimados.</p>
            <form id="custom-food-form" class="inline-form">
              <label for="cf-name">Nome do alimento</label>
              <input id="cf-name" name="name" type="text" maxlength="120" placeholder="Ex.: Granola caseira" required />

              <div class="form-row-4">
                <div><label>Kcal/100g</label><input name="calories" type="number" min="0" step="0.1" required /></div>
                <div><label>Prot (g)</label><input name="protein" type="number" min="0" step="0.1" value="0" required /></div>
                <div><label>Carb (g)</label><input name="carbs" type="number" min="0" step="0.1" value="0" required /></div>
                <div><label>Gord (g)</label><input name="fat" type="number" min="0" step="0.1" value="0" required /></div>
              </div>
              <label for="cf-source">Origem da informação</label>
              <select id="cf-source" name="source">
                <option value="Manual">Manual (rótulo / tabela)</option>
                <option value="Estimado">Estimado</option>
              </select>
              <button type="submit" class="btn-secondary">Salvar alimento na minha base</button>
            </form>

            <hr class="soft-divider" />
            <h3>Refeições favoritas</h3>
            <div class="favorite-actions">
              <button type="button" id="save-fav-meal-btn" class="btn-ghost btn-sm" ${dayMeals.length === 0 ? 'disabled' : ''}>
                ★ Salvar refeições de hoje como favorita
              </button>
            </div>
            ${
              store.favoriteMeals.length === 0
                ? `<p class="empty-state compact">Nenhuma refeição favorita salva ainda.</p>`
                : `<div class="list-stack">
                    ${store.favoriteMeals
                      .map(
                        (fav) => `
                          <div class="list-row">
                            <div>
                              <strong>${escapeHtml(fav.title)}</strong>
                              <span class="row-meta">${MEAL_LABELS[fav.meal_type] || fav.meal_type} · ${Array.isArray(fav.items) ? fav.items.length : 0} itens</span>
                            </div>
                            <div class="row-actions">
                              <button type="button" class="btn-primary btn-sm" data-apply-fav="${fav.id}">Registrar hoje</button>
                              <button type="button" class="btn-danger-ghost btn-sm" data-del-fav="${fav.id}">Excluir</button>
                            </div>
                          </div>
                        `,
                      )
                      .join('')}
                  </div>`
            }
          </article>
        </div>

        <article class="panel-card history-card">
          <h3>Refeições registradas em ${formatDateBR(selectedDate)}</h3>
          ${mealGroupsHtml}
        </article>
      </section>
    `;

    container.querySelector('#meal-date-filter')?.addEventListener('change', (e) => {
      selectedDate = e.target.value || toLocalDateString();
      draw();
    });

    container.querySelector('#food-search')?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      const firstMatch = getCombinedFoods().find((f) =>
        f.name.toLowerCase().includes(searchQuery.trim().toLowerCase()),
      );
      if (firstMatch) selectedFood = firstMatch;
      draw();
      const input = container.querySelector('#food-search');
      if (input) {
        input.focus();
        input.setSelectionRange(searchQuery.length, searchQuery.length);
      }
    });

    const foodSelect = container.querySelector('#food-select');
    const gramsEl = container.querySelector('#meal-grams');
    const previewEl = container.querySelector('#nutrition-preview');

    function updatePreview() {
      const food = getCombinedFoods().find((f) => f.id === foodSelect?.value);
      if (food) selectedFood = food;
      gramsInput = Number(gramsEl?.value || 0);
      if (selectedFood && previewEl) {
        const p = calculateNutritionForGrams(selectedFood, gramsInput);
        previewEl.innerHTML = `
          <span>Cálculo automático (${gramsInput}g):</span>
          <strong>${p.calories} kcal</strong> · P ${p.protein_g}g · C ${p.carbs_g}g · G ${p.fat_g}g
          <span class="badge-source source-${selectedFood.source.toLowerCase()}">${selectedFood.source}</span>
        `;
      }
    }

    foodSelect?.addEventListener('change', updatePreview);
    gramsEl?.addEventListener('input', updatePreview);

    container.querySelector('#add-meal-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const food = getCombinedFoods().find((f) => f.id === fd.get('food_id'));
      const grams = Number(fd.get('grams'));
      if (!food || grams <= 0) return;
      const calc = calculateNutritionForGrams(food, grams);
      try {
        await store.insertRow('meal_logs', 'mealLogs', {
          meal_type: fd.get('meal_type'),
          meal_date: selectedDate,
          meal_time: fd.get('meal_time'),
          food_name: food.name,
          grams,
          calories: calc.calories,
          protein_g: calc.protein_g,
          carbs_g: calc.carbs_g,
          fat_g: calc.fat_g,
          source: food.source,
        });
        showToast(`${food.name} (${grams}g) adicionado!`);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    container.querySelector('#custom-food-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await store.insertRow('custom_foods', 'customFoods', {
          name: String(fd.get('name')).trim(),
          calories_per_100g: Number(fd.get('calories')),
          protein_per_100g: Number(fd.get('protein')),
          carbs_per_100g: Number(fd.get('carbs')),
          fat_per_100g: Number(fd.get('fat')),
          source: fd.get('source'),
        });
        showToast('Alimento personalizado salvo!');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    container.querySelector('#nutrition-goals-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await store.saveProfile({
          calorie_goal: Number(fd.get('calorie_goal')),
          protein_goal_g: Number(fd.get('protein_goal_g')),
          carbs_goal_g: Number(fd.get('carbs_goal_g')),
          fat_goal_g: Number(fd.get('fat_goal_g')),
        });
        showToast('Metas nutricionais atualizadas!');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    container.querySelector('#save-fav-meal-btn')?.addEventListener('click', async () => {
      const firstType = dayMeals[0]?.meal_type || 'almoco';
      const title = `${MEAL_LABELS[firstType]} (${formatDateBR(selectedDate)})`;
      const items = dayMeals.map((m) => ({
        food_name: m.food_name,
        grams: m.grams,
        calories: m.calories,
        protein_g: m.protein_g,
        carbs_g: m.carbs_g,
        fat_g: m.fat_g,
        source: m.source,
        meal_type: m.meal_type,
      }));
      try {
        await store.insertRow('favorite_meals', 'favoriteMeals', {
          title,
          meal_type: firstType,
          items,
        });
        showToast('Refeição salva nos favoritos!');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    container.querySelectorAll('[data-apply-fav]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const fav = store.favoriteMeals.find((f) => f.id === Number(btn.dataset.applyFav));
        if (!fav || !Array.isArray(fav.items)) return;
        try {
          for (const item of fav.items) {
            await store.insertRow('meal_logs', 'mealLogs', {
              meal_type: item.meal_type || fav.meal_type,
              meal_date: selectedDate,
              meal_time: '12:00',
              food_name: item.food_name,
              grams: item.grams,
              calories: item.calories,
              protein_g: item.protein_g,
              carbs_g: item.carbs_g,
              fat_g: item.fat_g,
              source: item.source || 'Manual',
            });
          }
          showToast('Refeição favorita registrada!');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    container.querySelectorAll('[data-del-fav]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await store.deleteRow('favorite_meals', 'favoriteMeals', Number(btn.dataset.delFav));
          showToast('Favorito removido.');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    container.querySelectorAll('[data-edit-meal-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingMealId = Number(btn.dataset.editMealBtn);
        draw();
      });
    });

    container.querySelector('[data-cancel-meal]')?.addEventListener('click', () => {
      editingMealId = null;
      draw();
    });

    container.querySelectorAll('[data-edit-meal]').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = Number(form.dataset.editMeal);
        const existing = store.mealLogs.find((m) => m.id === id);
        if (!existing) return;
        const fd = new FormData(form);
        const newGrams = Number(fd.get('grams'));
        const ratio = newGrams / Number(existing.grams || 1);
        try {
          await store.updateRow('meal_logs', 'mealLogs', id, {
            grams: newGrams,
            meal_time: fd.get('meal_time'),
            calories: Number((Number(existing.calories) * ratio).toFixed(1)),
            protein_g: Number((Number(existing.protein_g) * ratio).toFixed(1)),
            carbs_g: Number((Number(existing.carbs_g) * ratio).toFixed(1)),
            fat_g: Number((Number(existing.fat_g) * ratio).toFixed(1)),
          });
          editingMealId = null;
          showToast('Refeição atualizada!');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    container.querySelectorAll('[data-del-meal-btn]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await store.deleteRow('meal_logs', 'mealLogs', Number(btn.dataset.delMealBtn));
          showToast('Item removido.');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  draw();
}
