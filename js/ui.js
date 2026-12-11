/**
 * ui.js — Utilitas antarmuka: Toast notification, formatter, badge status, dan ikon Lucide.
 */
window.AppUI = (function () {
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);
  }

  function getStatusBadge(status) {
    const styles = {
      Tersedia: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      'Stok Menipis': 'bg-amber-50 text-amber-700 border-amber-200/80',
      Habis: 'bg-rose-50 text-rose-700 border-rose-200/80',
    };
    const dotColors = {
      Tersedia: 'bg-emerald-500',
      'Stok Menipis': 'bg-amber-500',
      Habis: 'bg-rose-500',
    };

    const badgeClass = styles[status] || 'bg-slate-100 text-slate-700 border-slate-200';
    const dotClass = dotColors[status] || 'bg-slate-400';

    return `
      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${badgeClass}">
        <span class="w-1.5 h-1.5 rounded-full ${dotClass}"></span>
        ${escapeHtml(status)}
      </span>
    `;
  }

  function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const palette = {
      success: {
        bg: 'bg-white border-emerald-200',
        iconBg: 'bg-emerald-50 text-emerald-600',
        icon: 'check-circle-2',
      },
      error: {
        bg: 'bg-white border-rose-200',
        iconBg: 'bg-rose-50 text-rose-600',
        icon: 'alert-circle',
      },
      info: {
        bg: 'bg-white border-indigo-200',
        iconBg: 'bg-indigo-50 text-indigo-600',
        icon: 'info',
      },
    };

    const cfg = palette[type] || palette.info;
    const toast = document.createElement('div');
    toast.className = `pointer-events-auto flex items-center gap-3 p-3.5 rounded-xl border shadow-lg shadow-slate-200/70 ${cfg.bg} animate-toast-in`;
    toast.innerHTML = `
      <div class="w-8 h-8 rounded-lg ${cfg.iconBg} flex items-center justify-center shrink-0">
        <i data-lucide="${cfg.icon}" class="w-4 h-4"></i>
      </div>
      <p class="text-sm font-medium text-slate-800 flex-1">${escapeHtml(message)}</p>
      <button type="button" class="text-slate-400 hover:text-slate-600 transition cursor-pointer" aria-label="Tutup notifikasi">
        <i data-lucide="x" class="w-4 h-4"></i>
      </button>
    `;

    const closeBtn = toast.querySelector('button');
    const dismiss = () => {
      toast.classList.remove('animate-toast-in');
      toast.classList.add('animate-toast-out');
      toast.addEventListener('animationend', () => toast.remove(), { once: true });
    };

    closeBtn.addEventListener('click', dismiss);
    container.appendChild(toast);
    refreshIcons();

    setTimeout(() => {
      if (toast.isConnected) dismiss();
    }, 3500);
  }

  return {
    refreshIcons,
    escapeHtml,
    formatRupiah,
    getStatusBadge,
    showToast,
  };
})();
