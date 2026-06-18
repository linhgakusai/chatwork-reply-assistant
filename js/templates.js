const MAX_TEMPLATES = 20;

const Templates = {
  getAll() {
    return Storage.getTemplates();
  },

  add(name, message) {
    const all = this.getAll();
    if (all.length >= MAX_TEMPLATES) {
      throw new Error(`テンプレートは最大${MAX_TEMPLATES}件まで保存できます。`);
    }
    const template = {
      id: 'tpl_' + Date.now(),
      name: name.trim(),
      message: message.trim(),
      createdAt: new Date().toISOString(),
    };
    Storage.setTemplates([template, ...all]);
    return template;
  },

  delete(id) {
    Storage.setTemplates(this.getAll().filter(t => t.id !== id));
  },

  render(onUse) {
    const list = document.getElementById('templateList');
    const empty = document.getElementById('templateEmpty');
    const templates = this.getAll();

    if (templates.length === 0) {
      list.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }

    empty.classList.add('hidden');
    list.innerHTML = templates.map(t => `
      <div class="template-item">
        <div class="template-item-body">
          <p class="template-item-name">${escapeHtml(t.name)}</p>
          <p class="template-item-preview">${escapeHtml(t.message)}</p>
        </div>
        <div class="template-item-actions">
          <button class="template-use-btn" data-id="${t.id}">使う</button>
          <button class="template-delete-btn" data-id="${t.id}">削除</button>
        </div>
      </div>
    `).join('');

    list.querySelectorAll('.template-use-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const template = this.getAll().find(t => t.id === btn.dataset.id);
        if (template) onUse(template.message);
      });
    });

    list.querySelectorAll('.template-delete-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.delete(btn.dataset.id);
        this.render(onUse);
      });
    });
  },
};

