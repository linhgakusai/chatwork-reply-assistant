const MAX_HISTORY = 20;

const LEVEL_LABELS = {
  normal: '普通',
  polite: '丁寧',
  'very-polite': 'とても丁寧',
};

const History = {
  getAll() {
    return Storage.getHistory();
  },

  add(inputMessage, level, reply) {
    const item = {
      id: 'hist_' + Date.now(),
      inputMessage,
      level,
      reply,
      createdAt: new Date().toISOString(),
    };
    const updated = [item, ...this.getAll()].slice(0, MAX_HISTORY);
    Storage.setHistory(updated);
    return item;
  },

  delete(id) {
    Storage.setHistory(this.getAll().filter(h => h.id !== id));
  },

  clearAll() {
    Storage.setHistory([]);
  },

  render(onRestore) {
    const list = document.getElementById('historyList');
    const empty = document.getElementById('historyEmpty');
    const clearBtn = document.getElementById('historyClearBtn');
    const items = this.getAll();

    if (items.length === 0) {
      list.innerHTML = '';
      empty.classList.remove('hidden');
      clearBtn.classList.add('hidden');
      return;
    }

    empty.classList.add('hidden');
    clearBtn.classList.remove('hidden');

    list.innerHTML = items.map(item => `
      <div class="history-item">
        <div class="history-item-meta">
          <span class="history-date">${formatDate(item.createdAt)}</span>
          <span class="history-level-badge">${escapeHtml(LEVEL_LABELS[item.level] ?? item.level)}</span>
        </div>
        <p class="history-preview-input">${escapeHtml(item.inputMessage)}</p>
        <p class="history-preview-reply">→ ${escapeHtml(item.reply)}</p>
        <div class="history-item-actions">
          <button class="history-restore-btn" data-id="${item.id}">再表示</button>
          <button class="history-delete-btn" data-id="${item.id}">削除</button>
        </div>
      </div>
    `).join('');

    list.querySelectorAll('.history-restore-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = this.getAll().find(h => h.id === btn.dataset.id);
        if (item) onRestore(item);
      });
    });

    list.querySelectorAll('.history-delete-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.delete(btn.dataset.id);
        this.render(onRestore);
      });
    });

    clearBtn.onclick = () => {
      this.clearAll();
      this.render(onRestore);
    };
  },
};

function formatDate(isoString) {
  const d = new Date(isoString);
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const hours = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${month}/${day} ${hours}:${mins}`;
}
