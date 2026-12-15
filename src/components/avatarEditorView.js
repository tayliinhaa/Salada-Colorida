import {
  ACCESSORY_ITEMS,
  ACHIEVEMENTS,
  BOTTOM_STYLES,
  EYE_COLORS,
  EYE_STYLES,
  EYEBROW_STYLES,
  FACE_SHAPES,
  HAIR_COLORS,
  HAIR_STYLES,
  MOUTH_STYLES,
  NOSE_STYLES,
  OUTFIT_COLORS,
  SKIN_TONES,
  TOP_STYLES,
} from '../data/avatarCatalog.js';
import { store } from '../state/store.js';
import { escapeHtml, showToast } from '../utils/dom.js';
import { renderAvatarSvg } from './avatarRenderer.js';

const POSES = [
  { id: 'idle', label: 'Normal' },
  { id: 'wave', label: 'Saudação' },
  { id: 'celebrate', label: 'Comemorar' },
  { id: 'relax', label: 'Descanso' },
];

const EDITOR_TABS = [
  { id: 'appearance', label: 'Aparência' },
  { id: 'hair', label: 'Cabelo' },
  { id: 'clothes', label: 'Roupas' },
  { id: 'accessories', label: 'Acessórios' },
  { id: 'looks', label: 'Looks & Conquistas' },
];

export function renderAvatarEditorView(container) {
  let draft = {
    ...store.avatar,
    accessories: [...(store.avatar.accessories || [])],
  };
  let activeTab = 'appearance';
  let previewPose = 'idle';

  function renderSwatches(items, selectedId, field, colorKey = 'hex') {
    return `
      <div class="swatch-row">
        ${items
          .map(
            (item) => `
              <button
                type="button"
                class="swatch-btn ${selectedId === item.id ? 'active' : ''}"
                data-field="${field}"
                data-val="${item.id}"
                title="${escapeHtml(item.label)}"
                style="background:${item[colorKey] || item.base}"
              ></button>
            `,
          )
          .join('')}
      </div>
    `;
  }

  function renderChoiceGrid(items, selectedId, field, unlocked) {
    return `
      <div class="choice-grid">
        ${items
          .map((item) => {
            const locked = item.achievement && !unlocked.has(item.achievement);
            return `
              <button
                type="button"
                class="choice-card ${selectedId === item.id ? 'active' : ''} ${locked ? 'locked' : ''}"
                data-field="${field}"
                data-val="${item.id}"
                ${locked ? 'disabled title="Desbloqueie com conquistas na aba Looks & Conquistas"' : ''}
              >
                <span class="choice-title">${escapeHtml(item.label)}</span>
                ${item.category ? `<span class="choice-sub">${escapeHtml(item.category)}</span>` : ''}
                ${locked ? `<span class="choice-lock">Conquista</span>` : ''}
              </button>
            `;
          })
          .join('')}
      </div>
    `;
  }

  function draw() {
    const unlocked = store.getUnlockedAchievements();
    const hasUnsaved = JSON.stringify(draft) !== JSON.stringify(store.avatar);

    let tabBody = '';
    if (activeTab === 'appearance') {
      tabBody = `
        <div class="editor-group">
          <h4>Tom de pele</h4>
          ${renderSwatches(SKIN_TONES, draft.skinTone, 'skinTone', 'base')}
        </div>
        <div class="editor-group">
          <h4>Formato do rosto</h4>
          ${renderChoiceGrid(FACE_SHAPES, draft.faceShape, 'faceShape', unlocked)}
        </div>
        <div class="editor-group">
          <h4>Olhos & Cor</h4>
          ${renderChoiceGrid(EYE_STYLES, draft.eyeStyle, 'eyeStyle', unlocked)}
          ${renderSwatches(EYE_COLORS, draft.eyeColor, 'eyeColor')}
        </div>
        <div class="editor-group">
          <h4>Sobrancelhas</h4>
          ${renderChoiceGrid(EYEBROW_STYLES, draft.eyebrowStyle, 'eyebrowStyle', unlocked)}
        </div>
        <div class="editor-group">
          <h4>Nariz</h4>
          ${renderChoiceGrid(NOSE_STYLES, draft.noseStyle, 'noseStyle', unlocked)}
        </div>
        <div class="editor-group">
          <h4>Boca</h4>
          ${renderChoiceGrid(MOUTH_STYLES, draft.mouthStyle, 'mouthStyle', unlocked)}
        </div>
      `;
    } else if (activeTab === 'hair') {
      tabBody = `
        <div class="editor-group">
          <h4>Cor do cabelo</h4>
          ${renderSwatches(HAIR_COLORS, draft.hairColor, 'hairColor')}
        </div>
        <div class="editor-group">
          <h4>Cortes & Penteados</h4>
          ${renderChoiceGrid(HAIR_STYLES, draft.hairStyle, 'hairStyle', unlocked)}
        </div>
      `;
    } else if (activeTab === 'clothes') {
      tabBody = `
        <div class="editor-group">
          <h4>Parte de cima</h4>
          ${renderChoiceGrid(TOP_STYLES, draft.topStyle, 'topStyle', unlocked)}
          <p class="field-caption">Cor da peça superior</p>
          ${renderSwatches(OUTFIT_COLORS, draft.topColor, 'topColor')}
        </div>
        <div class="editor-group">
          <h4>Parte de baixo ou Vestido</h4>
          ${renderChoiceGrid(BOTTOM_STYLES, draft.bottomStyle, 'bottomStyle', unlocked)}
          <p class="field-caption">Cor da peça inferior / vestido</p>
          ${renderSwatches(OUTFIT_COLORS, draft.bottomColor, 'bottomColor')}
        </div>
      `;
    } else if (activeTab === 'accessories') {
      tabBody = `
        <div class="editor-group">
          <h4>Acessórios combináveis</h4>
          <p class="field-caption">Clique para adicionar ou remover peças do seu visual.</p>
          <div class="choice-grid">
            ${ACCESSORY_ITEMS.map((item) => {
              const locked = item.achievement && !unlocked.has(item.achievement);
              const active = draft.accessories.includes(item.id);
              return `
                <button
                  type="button"
                  class="choice-card ${active ? 'active' : ''} ${locked ? 'locked' : ''}"
                  data-toggle-acc="${item.id}"
                  data-slot="${item.slot}"
                  ${locked ? 'disabled' : ''}
                >
                  <span class="choice-title">${escapeHtml(item.label)}</span>
                  <span class="choice-sub">${active ? 'Em uso' : locked ? 'Bloqueado' : 'Disponível'}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else {
      tabBody = `
        <div class="editor-group">
          <h4>Guarda-roupa digital — Salvar look atual</h4>
          <form id="save-look-form" class="dash-inline-water">
            <input type="text" name="title" maxlength="80" placeholder="Ex.: Look Academia, Look Cozy..." required />
            <button type="submit" class="btn-secondary btn-sm">Salvar look</button>
          </form>
        </div>
        <div class="editor-group">
          <h4>Meus looks salvos (${store.savedLooks.length})</h4>
          ${
            store.savedLooks.length === 0
              ? `<p class="empty-state compact">Nenhum look salvo ainda. Monte sua combinação e salve acima!</p>`
              : `<div class="list-stack">
                  ${store.savedLooks
                    .map(
                      (look) => `
                        <div class="list-row">
                          <div>
                            <strong>${escapeHtml(look.title)}</strong>
                            <span class="row-meta">Combinação salva no guarda-roupa</span>
                          </div>
                          <div class="row-actions">
                            <button type="button" class="btn-primary btn-sm" data-apply-look="${look.id}">Vestir</button>
                            <button type="button" class="btn-danger-ghost btn-sm" data-del-look="${look.id}">Excluir</button>
                          </div>
                        </div>
                      `,
                    )
                    .join('')}
                </div>`
          }
        </div>
        <div class="editor-group">
          <h4>Conquistas & Peças desbloqueáveis</h4>
          <div class="list-stack">
            ${ACHIEVEMENTS.map((ach) => {
              const isUnlocked = unlocked.has(ach.id);
              return `
                <div class="list-row">
                  <div>
                    <strong>${escapeHtml(ach.title)}</strong>
                    <span class="row-meta">${escapeHtml(ach.description)} · ${escapeHtml(ach.rewardLabel)}</span>
                  </div>
                  <span class="status-pill ${isUnlocked ? 'status-concluido' : 'status-pendente'}">
                    ${isUnlocked ? 'Desbloqueado' : 'Em andamento'}
                  </span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <section class="module-section">
        <div class="section-heading">
          <div>
            <p class="eyebrow"><span class="eyebrow-line"></span>ESTÚDIO DE PERSONAGEM</p>
            <h2>Meu Personagem <span>✳</span></h2>
          </div>
          <span class="entry-count">${hasUnsaved ? 'Alterações não salvas' : 'Personagem sincronizado'}</span>
        </div>

        <div class="avatar-studio-grid">
          <aside class="panel-card avatar-stage-card">
            <div class="avatar-stage-backdrop">
              ${renderAvatarSvg(draft, { pose: previewPose, className: 'avatar-svg avatar-svg-large' })}
            </div>

            <div class="pose-bar" aria-label="Poses do personagem">
              ${POSES.map(
                (p) => `
                  <button type="button" class="tab-btn ${previewPose === p.id ? 'active' : ''}" data-pose="${p.id}">
                    ${p.label}
                  </button>
                `,
              ).join('')}
            </div>

            <label class="checkbox-label reaction-toggle">
              <input type="checkbox" id="toggle-reactions" ${draft.reactionsEnabled !== false ? 'checked' : ''} />
              Ativar animações e reações do personagem
            </label>
          </aside>

          <div class="panel-card avatar-controls-card">
            <div class="editor-tabs">
              ${EDITOR_TABS.map(
                (t) => `
                  <button type="button" class="nav-pill ${activeTab === t.id ? 'active' : ''}" data-editor-tab="${t.id}">
                    ${t.label}
                  </button>
                `,
              ).join('')}
            </div>

            <div class="editor-scroll-body">
              ${tabBody}
            </div>

            <div class="editor-footer-actions">
              <button type="button" id="undo-avatar-btn" class="btn-ghost" ${!hasUnsaved ? 'disabled' : ''}>
                Desfazer alterações
              </button>
              <button type="button" id="save-avatar-btn" class="btn-primary">
                Salvar personagem
              </button>
            </div>
          </div>
        </div>
      </section>
    `;

    container.querySelectorAll('[data-pose]').forEach((btn) => {
      btn.addEventListener('click', () => {
        previewPose = btn.dataset.pose;
        draw();
      });
    });

    container.querySelector('#toggle-reactions')?.addEventListener('change', (e) => {
      draft.reactionsEnabled = e.target.checked;
      draw();
    });

    container.querySelectorAll('[data-editor-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.editorTab;
        draw();
      });
    });

    container.querySelectorAll('[data-field]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft[btn.dataset.field] = btn.dataset.val;
        draw();
      });
    });

    container.querySelectorAll('[data-toggle-acc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleAcc;
        const slot = btn.dataset.slot;
        const exists = draft.accessories.includes(id);
        if (exists) {
          draft.accessories = draft.accessories.filter((a) => a !== id);
        } else {
          // Replace any existing accessory in the same slot (glasses, hat, bag)
          const sameSlotIds = ACCESSORY_ITEMS.filter((x) => x.slot === slot).map((x) => x.id);
          draft.accessories = [
            ...draft.accessories.filter((a) => !sameSlotIds.includes(a)),
            id,
          ];
        }
        draw();
      });
    });

    container.querySelector('#undo-avatar-btn')?.addEventListener('click', () => {
      draft = { ...store.avatar, accessories: [...(store.avatar.accessories || [])] };
      showToast('Alterações desfeitas.');
      draw();
    });

    container.querySelector('#save-avatar-btn')?.addEventListener('click', async () => {
      await store.saveAvatar(draft);
      showToast('Personagem salvo com sucesso!');
    });

    container.querySelector('#save-look-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const title = String(fd.get('title') || '').trim();
      if (!title) return;
      await store.saveLook(title, draft);
      await store.saveAvatar(draft);
      showToast(`Look "${title}" salvo no guarda-roupa!`);
    });

    container.querySelectorAll('[data-apply-look]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const look = store.savedLooks.find((l) => l.id === Number(btn.dataset.applyLook));
        if (!look) return;
        draft = {
          ...look.avatar_config,
          accessories: [...(look.avatar_config.accessories || [])],
        };
        await store.saveAvatar(draft);
        showToast(`Look "${look.title}" aplicado!`);
      });
    });

    container.querySelectorAll('[data-del-look]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await store.deleteLook(Number(btn.dataset.delLook));
        showToast('Look removido.');
      });
    });
  }

  draw();
}
