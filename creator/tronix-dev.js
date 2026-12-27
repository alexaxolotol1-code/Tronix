import {get, put} from '../core/storage.js';

const DRAFT_KEY = 'tronixDevDraft';
const EDITORS = [
  ['html', 'HTML'],
  ['css', 'CSS'],
  ['javascript', 'JavaScript']
];

const starterDraft = {
  name: 'My first Tronix game',
  html: '<main class="game">\n  <h1>My first game</h1>\n  <p>Make something fun, then press Run to try it.</p>\n  <button id="score-button">Collect a star</button>\n  <p>Stars: <output id="score">0</output></p>\n</main>',
  css: 'body {\n  min-height: 100vh;\n  margin: 0;\n  display: grid;\n  place-items: center;\n  background: linear-gradient(135deg, #172c52, #563c82);\n  color: white;\n  font: 18px system-ui, sans-serif;\n}\n\n.game {\n  padding: 32px;\n  border: 1px solid #ffffff55;\n  border-radius: 20px;\n  background: #ffffff18;\n  text-align: center;\n}\n\nbutton {\n  padding: 12px 18px;\n  border: 0;\n  border-radius: 10px;\n  cursor: pointer;\n}',
  javascript: 'let score = 0;\ndocument.querySelector("#score-button").addEventListener("click", () => {\n  score += 1;\n  document.querySelector("#score").textContent = score;\n});'
};

function readDraft() {
  const saved = get(DRAFT_KEY, {});
  return Object.fromEntries(Object.keys(starterDraft).map(key => [
    key,
    typeof saved?.[key] === 'string' ? saved[key] : starterDraft[key]
  ]));
}

function makePreview(draft) {
  const policy = "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; connect-src 'none'; font-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
  const script = draft.javascript.replace(/<\/script/gi, '<\\/script');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${draft.css}</style></head><body>${draft.html}<script>${script}</script></body></html>`;
}

export function mountTronixDev(container, identity, onSignup) {
  if (identity.kind === 'guest') {
    container.innerHTML = '<section class="card dev-gate"><h2>Build and code your own games</h2><p>Tronix Dev is for signed-in creators. Create an account to start a local game draft.</p><button id="dev-signup" class="primary">Sign up to use Tronix Dev</button></section>';
    document.getElementById('dev-signup').addEventListener('click', onSignup);
    return;
  }

  const draft = readDraft();
  let activeEditor = 'html';
  container.innerHTML = `<section class="card dev-studio">
    <div class="dev-heading"><div><h2>Tronix Dev</h2><p class="muted">Write HTML, CSS, and JavaScript, then run your game in an isolated preview.</p></div><div class="dev-actions"><button id="dev-save">Save draft</button><button id="dev-run" class="primary">▶ Run preview</button></div></div>
    <label class="dev-project-name">Game name<input id="dev-name" maxlength="80" value=""></label>
    <p id="dev-status" class="muted" role="status" aria-live="polite">Drafts are saved in this browser only; publishing and shared editing are not connected yet.</p>
    <div class="dev-workspace">
      <div class="dev-code-panel">
        <div class="dev-tabs" role="tablist" aria-label="Game source files"></div>
        <textarea id="dev-editor" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Game source code"></textarea>
      </div>
      <div class="dev-preview-panel"><h3>Live preview</h3><iframe id="dev-preview" title="Tronix Dev game preview" sandbox="allow-scripts"></iframe></div>
    </div>
  </section>`;

  const nameInput = document.getElementById('dev-name');
  const editor = document.getElementById('dev-editor');
  const tabs = document.querySelector('.dev-tabs');
  const status = document.getElementById('dev-status');
  const preview = document.getElementById('dev-preview');
  nameInput.value = draft.name;

  function saveDraft() {
    draft.name = nameInput.value.trim() || 'Untitled game';
    try {
      put(DRAFT_KEY, draft);
      status.textContent = `Saved "${draft.name}" in this browser.`;
      return true;
    } catch (error) {
      console.error('Could not save the Tronix Dev draft:', error);
      status.textContent = 'Draft could not be saved. Check browser storage space and permissions.';
      return false;
    }
  }

  function setEditor(language) {
    activeEditor = language;
    editor.value = draft[language];
    tabs.querySelectorAll('[role="tab"]').forEach(tab => {
      const selected = tab.dataset.editor === language;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
  }

  tabs.innerHTML = EDITORS.map(([language, label]) => `<button type="button" role="tab" data-editor="${language}" aria-selected="false" tabindex="-1">${label}</button>`).join('');
  tabs.querySelectorAll('[role="tab"]').forEach(tab => {
    tab.addEventListener('click', () => setEditor(tab.dataset.editor));
  });
  editor.addEventListener('input', () => {
    draft[activeEditor] = editor.value;
    status.textContent = 'Unsaved changes';
  });
  nameInput.addEventListener('input', () => {
    status.textContent = 'Unsaved changes';
  });
  document.getElementById('dev-save').addEventListener('click', saveDraft);
  document.getElementById('dev-run').addEventListener('click', () => {
    draft[activeEditor] = editor.value;
    draft.name = nameInput.value.trim() || 'Untitled game';
    preview.srcdoc = makePreview(draft);
    status.textContent = `Running "${draft.name}" in a sandboxed preview.`;
  });

  setEditor(activeEditor);
  preview.srcdoc = makePreview(draft);
}
