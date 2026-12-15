import { store } from '../state/store.js';
import { escapeHtml, showToast } from '../utils/dom.js';

export function renderAuthGate(container) {
  let mode = 'login';

  function draw() {
    container.innerHTML = `
      <section class="auth-gate">
        <div class="auth-intro">
          <p class="eyebrow"><span class="eyebrow-line"></span>SEU ESPAÇO PESSOAL</p>
          <h2>Entre para organizar sua rotina com segurança</h2>
          <p class="auth-copy">
            Cada conta mantém seus próprios registros de hidratação, alimentação, treinos,
            estudos e tarefas de forma independente e salva no banco de dados.
          </p>
        </div>
        <form id="auth-form" class="entry-form auth-card">
          <div class="auth-tabs">
            <button type="button" class="tab-btn ${mode === 'login' ? 'active' : ''}" data-auth-mode="login">Entrar</button>
            <button type="button" class="tab-btn ${mode === 'signup' ? 'active' : ''}" data-auth-mode="signup">Criar conta</button>
          </div>
          ${
            mode === 'signup'
              ? `<label for="auth-name">Seu nome</label>
                 <input id="auth-name" name="displayName" type="text" placeholder="Ex.: Maria Tayla" required />`
              : ''
          }
          <label for="auth-email">E-mail</label>
          <input id="auth-email" name="email" type="email" placeholder="voce@exemplo.com" required />

          <label for="auth-password">Senha (mínimo 6 caracteres)</label>
          <input id="auth-password" name="password" type="password" minlength="6" placeholder="••••••••" required />

          <button type="submit" id="auth-submit">
            ${mode === 'login' ? 'Entrar na minha conta' : 'Criar conta e começar'} <span>→</span>
          </button>
          <p id="auth-feedback" class="form-feedback" role="status" aria-live="polite"></p>
        </form>
      </section>
    `;

    container.querySelectorAll('[data-auth-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.authMode;
        draw();
      });
    });

    const form = container.querySelector('#auth-form');
    const feedback = container.querySelector('#auth-feedback');
    const submit = container.querySelector('#auth-submit');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      feedback.textContent = '';
      feedback.className = 'form-feedback';
      submit.disabled = true;

      const fd = new FormData(form);
      const email = String(fd.get('email') || '').trim();
      const password = String(fd.get('password') || '');
      const displayName = String(fd.get('displayName') || '').trim();

      try {
        if (mode === 'signup') {
          const res = await store.signUp(email, password, displayName);
          if (!res.session) {
            feedback.textContent =
              'Conta criada! Verifique seu e-mail para confirmar o cadastro antes de entrar.';
            feedback.classList.add('form-success');
          } else {
            showToast('Bem-vindo(a) ao Salada Colorida!');
          }
        } else {
          await store.signIn(email, password);
          showToast('Login realizado com sucesso!');
        }
      } catch (err) {
        feedback.textContent = err.message || 'Não foi possível autenticar.';
        feedback.classList.add('form-error');
      } finally {
        submit.disabled = false;
      }
    });
  }

  draw();
}

export function renderTopbarUser(slotEl) {
  if (!slotEl) return;
  if (!store.user) {
    slotEl.innerHTML = `<span class="topbar-note"><span class="online-dot"></span> seu espaço de bem-estar</span>`;
    return;
  }
  const name = store.profile.display_name || store.user.email;
  slotEl.innerHTML = `
    <div class="topbar-user">
      <span class="topbar-note"><span class="online-dot"></span> ${escapeHtml(name)}</span>
      <button type="button" id="logout-btn" class="btn-ghost btn-sm">Sair</button>
    </div>
  `;
  slotEl.querySelector('#logout-btn')?.addEventListener('click', async () => {
    await store.signOut();
    showToast('Você saiu da sua conta.');
  });
}
