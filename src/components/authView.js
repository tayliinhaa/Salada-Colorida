import { store } from '../state/store.js';
import { escapeHtml, showToast } from '../utils/dom.js';

export function renderAuthGate(container) {
  let mode = 'login'; // 'login' | 'signup' | 'recovery'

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
            <button type="button" class="tab-btn ${mode === 'recovery' ? 'active' : ''}" data-auth-mode="recovery">Recuperar senha</button>
          </div>
          ${
            mode === 'signup'
              ? `<label for="auth-name">Seu nome</label>
                 <input id="auth-name" name="displayName" type="text" placeholder="Ex.: Maria Tayla" required />`
              : ''
          }
          <label for="auth-email">E-mail</label>
          <input id="auth-email" name="email" type="email" placeholder="voce@exemplo.com" required />

          ${
            mode !== 'recovery'
              ? `<label for="auth-password">Senha (mínimo 6 caracteres)</label>
                 <input id="auth-password" name="password" type="password" minlength="6" placeholder="••••••••" required />`
              : `<p class="field-caption">Enviaremos um link seguro para você redefinir sua senha.</p>`
          }

          <button type="submit" id="auth-submit">
            ${
              mode === 'login'
                ? 'Entrar na minha conta'
                : mode === 'signup'
                  ? 'Criar conta'
                  : 'Enviar link de recuperação'
            } <span>→</span>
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
          if (res.session) {
            showToast('Conta criada! Bem-vindo(a) ao Salada Colorida.');
          } else {
            feedback.textContent =
              'A conta foi criada, mas o Supabase ainda está com "Confirm email" ativado. Desative "Confirm email" em Authentication → Providers → Email no painel do Supabase para liberar acesso imediato.';
            feedback.classList.add('form-error');
          }
        } else if (mode === 'recovery') {
          await store.resetPassword(email);
          feedback.textContent =
            'Link de recuperação enviado! Verifique sua caixa de entrada para definir uma nova senha.';
          feedback.classList.add('form-success');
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

export function renderPasswordUpdateView(container) {
  container.innerHTML = `
    <section class="auth-gate">
      <div class="auth-intro">
        <p class="eyebrow"><span class="eyebrow-line"></span>RECUPERAÇÃO DE SENHA</p>
        <h2>Defina sua nova senha</h2>
        <p class="auth-copy">Escolha uma nova senha com pelo menos 6 caracteres para continuar acessando sua conta.</p>
      </div>
      <form id="new-password-form" class="entry-form auth-card">
        <label for="new-password-input">Nova senha</label>
        <input id="new-password-input" name="password" type="password" minlength="6" placeholder="••••••••" required />
        <button type="submit">Salvar nova senha e entrar <span>→</span></button>
        <p id="pw-feedback" class="form-feedback" role="status" aria-live="polite"></p>
      </form>
    </section>
  `;

  const form = container.querySelector('#new-password-form');
  const feedback = container.querySelector('#pw-feedback');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    try {
      await store.updatePassword(String(fd.get('password') || ''));
      showToast('Senha atualizada com sucesso!');
    } catch (err) {
      feedback.textContent = err.message || 'Erro ao atualizar senha.';
      feedback.className = 'form-feedback form-error';
    }
  });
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
