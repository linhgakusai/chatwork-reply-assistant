// State
let selectedLevel = 'polite';

// DOM - 返信生成
const levelBtns = document.querySelectorAll('.level-btn');
const generateBtn = document.getElementById('generateBtn');
const btnSpinner = document.getElementById('btnSpinner');
const btnIcon = document.getElementById('btnIcon');
const btnText = document.getElementById('btnText');
const inputMessage = document.getElementById('inputMessage');
const outputSection = document.getElementById('outputSection');
const outputMessage = document.getElementById('outputMessage');
const copyBtn = document.getElementById('copyBtn');
const copyText = document.getElementById('copyText');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');

// DOM - タブ
const tabBtns = document.querySelectorAll('.tab-btn');
const panels = {
  main: document.getElementById('panel-main'),
  templates: document.getElementById('panel-templates'),
  history: document.getElementById('panel-history'),
};

// DOM - テンプレートモーダル
const saveTemplateBtn = document.getElementById('saveTemplateBtn');
const selectTemplateBtn = document.getElementById('selectTemplateBtn');
const templateModal = document.getElementById('templateModal');
const templateNameInput = document.getElementById('templateNameInput');
const templateModalPreview = document.getElementById('templateModalPreview');
const templateModalError = document.getElementById('templateModalError');
const templateModalCancel = document.getElementById('templateModalCancel');
const templateModalSave = document.getElementById('templateModalSave');

// ─── タブ切り替え ──────────────────────────────

function switchTab(tabName) {
  tabBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tabName));
  Object.entries(panels).forEach(([name, el]) => el.classList.toggle('hidden', name !== tabName));
  if (tabName === 'templates') Templates.render(useTemplate);
  if (tabName === 'history') History.render(restoreHistory);
}

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

function useTemplate(message) {
  inputMessage.value = message;
  switchTab('main');
  inputMessage.focus();
}

selectTemplateBtn.addEventListener('click', () => switchTab('templates'));

function restoreHistory(item) {
  inputMessage.value = item.inputMessage;
  outputMessage.value = item.reply;
  outputSection.classList.remove('hidden');
  levelBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.level === item.level));
  selectedLevel = item.level;
  switchTab('main');
}

// ─── テンプレート保存モーダル ───────────────────

saveTemplateBtn.addEventListener('click', () => {
  const message = inputMessage.value.trim();
  if (!message) {
    inputMessage.classList.add('input-error');
    inputMessage.focus();
    setTimeout(() => inputMessage.classList.remove('input-error'), 1500);
    return;
  }
  templateModalPreview.textContent = message;
  templateNameInput.value = '';
  templateModalError.textContent = '';
  templateModal.classList.remove('hidden');
  templateNameInput.focus();
});

templateModalCancel.addEventListener('click', closeTemplateModal);

templateModal.addEventListener('click', e => {
  if (e.target === templateModal) closeTemplateModal();
});

templateNameInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') templateModalSave.click();
  if (e.key === 'Escape') closeTemplateModal();
});

templateModalSave.addEventListener('click', () => {
  const name = templateNameInput.value.trim();
  if (!name) {
    templateModalError.textContent = 'テンプレート名を入力してください。';
    templateNameInput.focus();
    return;
  }
  try {
    Templates.add(name, inputMessage.value.trim());
    closeTemplateModal();
  } catch (err) {
    templateModalError.textContent = err.message;
  }
});

function closeTemplateModal() {
  templateModal.classList.add('hidden');
  templateModalError.textContent = '';
}

// ─── 丁寧レベル選択 ────────────────────────────

levelBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    levelBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedLevel = btn.dataset.level;
  });
});

// ─── 返信生成 ──────────────────────────────────

generateBtn.addEventListener('click', async () => {
  const message = inputMessage.value.trim();
  clearError();

  if (!message) {
    inputMessage.classList.add('input-error');
    inputMessage.focus();
    setTimeout(() => inputMessage.classList.remove('input-error'), 1500);
    return;
  }

  setLoading(true);

  try {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, level: selectedLevel }),
    });

    const data = await res.json();

    if (!res.ok) {
      showError(data.error ?? '予期しないエラーが発生しました。もう一度お試しください。');
      return;
    }

    outputMessage.value = data.reply;
    outputSection.classList.remove('hidden');
    outputSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    History.add(message, selectedLevel, data.reply);
  } catch {
    showError('ネットワークエラーが発生しました。接続を確認してください。');
  } finally {
    setLoading(false);
  }
});

// ─── コピー ────────────────────────────────────

copyBtn.addEventListener('click', () => {
  const text = outputMessage.value;
  if (!text) return;

  navigator.clipboard.writeText(text).then(() => {
    copyBtn.classList.add('copy-success');
    copyText.textContent = '✅ コピーしました！';
    setTimeout(() => {
      copyBtn.classList.remove('copy-success');
      copyText.textContent = '📋 コピーする';
    }, 2000);
  }).catch(() => {
    copyText.textContent = '❌ コピーに失敗しました';
    setTimeout(() => { copyText.textContent = '📋 コピーする'; }, 2000);
  });
});

// ─── ヘルパー ──────────────────────────────────

function setLoading(isLoading) {
  generateBtn.disabled = isLoading;
  btnSpinner.classList.toggle('hidden', !isLoading);
  btnIcon.classList.toggle('hidden', isLoading);
  btnText.textContent = isLoading ? '生成中...' : '返信を生成する';
}

function showError(msg) {
  errorText.textContent = msg;
  errorMessage.classList.remove('hidden');
  errorMessage.classList.add('flex');
}

function clearError() {
  errorMessage.classList.add('hidden');
  errorMessage.classList.remove('flex');
  errorText.textContent = '';
}
