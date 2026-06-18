const Storage = {
  getTemplates() {
    try {
      return JSON.parse(localStorage.getItem('cra_templates') ?? '[]');
    } catch {
      return [];
    }
  },

  setTemplates(templates) {
    localStorage.setItem('cra_templates', JSON.stringify(templates));
  },

  getHistory() {
    try {
      return JSON.parse(localStorage.getItem('cra_history') ?? '[]');
    } catch {
      return [];
    }
  },

  setHistory(history) {
    localStorage.setItem('cra_history', JSON.stringify(history));
  },
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
