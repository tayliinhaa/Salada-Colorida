import './style.css';
import { supabase } from './supabaseClient.js';

const form = document.querySelector('#entry-form');
const list = document.querySelector('#entries-list');
const statusMessage = document.querySelector('#status-message');
const entryCount = document.querySelector('#entry-count');
const submitButton = document.querySelector('#submit-button');
const feedback = document.querySelector('#form-feedback');

const categoryLabels = {
  treino: 'Movimento & treino',
  alimentacao: 'Alimentação',
  'bem-estar': 'Bem-estar',
};

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'long',
});

function renderEntries(entries) {
  list.replaceChildren();
  entryCount.textContent = `${entries.length} ${entries.length === 1 ? 'registro' : 'registros'}`;

  if (entries.length === 0) {
    statusMessage.textContent = 'Ainda não há registros. Que tal começar hoje?';
    statusMessage.hidden = false;
    return;
  }

  statusMessage.hidden = true;
  for (const entry of entries) {
    const card = document.createElement('article');
    card.className = 'entry-card';

    const top = document.createElement('div');
    top.className = 'entry-card-top';
    const category = document.createElement('span');
    category.className = `category-pill category-${entry.category}`;
    category.textContent = categoryLabels[entry.category] ?? 'Bem-estar';
    const date = document.createElement('time');
    date.dateTime = entry.created_at;
    date.textContent = dateFormatter.format(new Date(entry.created_at));
    top.append(category, date);

    const title = document.createElement('h3');
    title.textContent = entry.title;
    card.append(top, title);

    if (entry.notes) {
      const notes = document.createElement('p');
      notes.textContent = entry.notes;
      card.append(notes);
    }

    list.append(card);
  }
}

async function loadEntries() {
  statusMessage.hidden = false;
  statusMessage.textContent = 'Buscando seus registros...';
  const { data, error } = await supabase
    .from('routine_entries')
    .select('id, category, title, notes, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    statusMessage.textContent = `Não foi possível carregar os registros: ${error.message}`;
    entryCount.textContent = 'indisponível';
    return;
  }

  renderEntries(data);
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  feedback.textContent = '';
  submitButton.disabled = true;
  submitButton.textContent = 'Salvando...';

  const formData = new FormData(form);
  const entry = {
    category: formData.get('category'),
    title: formData.get('title').trim(),
    notes: formData.get('notes').trim() || null,
  };
  const { error } = await supabase.from('routine_entries').insert(entry);

  if (error) {
    feedback.textContent = `Não foi possível salvar: ${error.message}`;
    feedback.className = 'form-feedback form-error';
  } else {
    form.reset();
    feedback.textContent = 'Registro salvo. Muito bem por cuidar de você!';
    feedback.className = 'form-feedback form-success';
    await loadEntries();
  }

  submitButton.disabled = false;
  submitButton.innerHTML = 'Guardar meu registro <span>→</span>';
});

loadEntries();
