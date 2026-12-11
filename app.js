const dashboard = document.getElementById('dashboard');
const workspace = document.getElementById('app-workspace');
const btnHome = document.getElementById('btn-home');
const brandLogoBtn = document.getElementById('brand-logo-btn');
const btnInstall = document.getElementById('btn-install');
const btnTheme = document.getElementById('btn-theme');
const btnCmd = document.getElementById('btn-cmd');
const offlineBadge = document.getElementById('offline-badge');
const dashFilter = document.getElementById('dash-filter');
const cmdDialog = document.getElementById('cmd-dialog');
const cmdInput = document.getElementById('cmd-input');
const cmdList = document.getElementById('cmd-list');
const toastContainer = document.getElementById('toast-container');

window.AppModules = {};
window.OmniUI = {
  toast(message, type = 'info') {
    if (!toastContainer) return;
    const item = document.createElement('div');
    item.className = `toast toast-${type}`;
    item.textContent = message;
    toastContainer.append(item);
    window.setTimeout(() => {
      item.classList.add('toast-hide');
      window.setTimeout(() => item.remove(), 260);
    }, 3200);
  }
};

let currentCleanup = null;
let deferredPrompt = null;

const MODULE_REGISTRY = [
  { id: 'mindmap', icon: '🧠', name: 'MindMap Voice', desc: 'Mapas mentales arrastrables y dictado por voz' },
  { id: 'snapchart', icon: '📊', name: 'SnapChart Studio', desc: 'Gráficos estadísticos avanzados y métricas' },
  { id: 'speedread', icon: '⚡', name: 'SpeedRead RSVP', desc: 'Lectura rápida con enfoque ORP y progreso' },
  { id: 'plantpulse', icon: '🌱', name: 'PlantPulse Lab', desc: 'Análisis espectral RGB de muestras botánicas' },
  { id: 'chemlab', icon: '🧪', name: 'ChemLab Pro', desc: 'Balanceo, masa molar, estequiometría e historial' },
  { id: 'phishguard', icon: '🛡️', name: 'PhishGuard Audit', desc: 'Auditoría de enlaces y generador de claves' }
];

function openApp(appId, updateHash = true) {
  const app = window.AppModules[appId];
  if (!app || typeof app.init !== 'function') {
    stopCurrentApp();
    showAppError('Esta herramienta no está disponible. Recarga la página e inténtalo de nuevo.');
    return;
  }

  stopCurrentApp();
  dashboard.classList.add('hidden');
  workspace.classList.remove('hidden');
  btnHome.classList.remove('hidden');

  if (updateHash && window.location.hash !== `#${appId}`) {
    history.pushState({ appId }, '', `#${appId}`);
  }

  try {
    currentCleanup = app.init(workspace);
    workspace.focus();
  } catch (error) {
    console.error(`No se pudo iniciar ${appId}:`, error);
    showAppError('No se pudo iniciar esta herramienta. Recarga la página e inténtalo de nuevo.');
  }
}

function goHome(updateHash = true) {
  stopCurrentApp();
  workspace.replaceChildren();
  workspace.classList.add('hidden');
  btnHome.classList.add('hidden');
  dashboard.classList.remove('hidden');
  if (updateHash && window.location.hash) {
    history.pushState({}, '', window.location.pathname + window.location.search);
  }
}

function showAppError(message) {
  dashboard.classList.add('hidden');
  workspace.classList.remove('hidden');
  btnHome.classList.remove('hidden');
  workspace.replaceChildren();
  const notice = document.createElement('p');
  notice.className = 'status-message error';
  notice.setAttribute('role', 'alert');
  notice.textContent = message;
  workspace.append(notice);
}

function stopCurrentApp() {
  if (typeof currentCleanup === 'function') {
    try {
      currentCleanup();
    } catch (error) {
      console.error('Error al cerrar la herramienta:', error);
    }
  }
  currentCleanup = null;
}

// Dashboard navigation
dashboard.addEventListener('click', (event) => {
  const card = event.target.closest('[data-app]');
  if (card && dashboard.contains(card)) openApp(card.dataset.app);
});

btnHome.addEventListener('click', () => goHome(true));
brandLogoBtn.addEventListener('click', () => goHome(true));

// Dashboard instant filter
dashFilter?.addEventListener('input', () => {
  const q = dashFilter.value.trim().toLowerCase();
  document.querySelectorAll('#cards-grid .card').forEach((card) => {
    const text = `${card.textContent} ${card.dataset.keywords || ''}`.toLowerCase();
    card.classList.toggle('hidden', q !== '' && !text.includes(q));
  });
});

// Global Backup & Restore
document.getElementById('btn-backup-export')?.addEventListener('click', () => {
  const backup = {
    app: 'OmniSuite Enterprise',
    exportedAt: new Date().toISOString(),
    data: {}
  };
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('omnisuite.')) {
      backup.data[key] = localStorage.getItem(key);
    }
  }
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.download = `omnisuite-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
  a.href = url;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  window.OmniUI.toast('Respaldo completo descargado.', 'success');
});

document.getElementById('btn-backup-import')?.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (!parsed || typeof parsed.data !== 'object') throw new Error('Archivo inválido');
    let count = 0;
    Object.entries(parsed.data).forEach(([k, v]) => {
      if (k.startsWith('omnisuite.') && typeof v === 'string') {
        localStorage.setItem(k, v);
        count++;
      }
    });
    window.OmniUI.toast(`Se restauraron ${count} registros de módulos.`, 'success');
  } catch (err) {
    window.OmniUI.toast('El archivo de respaldo no es válido.', 'error');
  }
  e.target.value = '';
});

// Command Palette (Ctrl+K / Cmd+K)
function renderCmdList(query = '') {
  if (!cmdList) return;
  const q = query.trim().toLowerCase();
  const items = [
    { id: '__home__', icon: '🏠', name: 'Ir al Menú Principal', desc: 'Ver todas las herramientas' },
    ...MODULE_REGISTRY
  ].filter((item) => !q || `${item.name} ${item.desc}`.toLowerCase().includes(q));

  cmdList.replaceChildren();
  items.forEach((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cmd-item${idx === 0 ? ' active' : ''}`;
    btn.innerHTML = `<span class="cmd-ico">${item.icon}</span><div><strong>${item.name}</strong><small>${item.desc}</small></div>`;
    btn.addEventListener('click', () => {
      cmdDialog.close();
      if (item.id === '__home__') goHome(true);
      else openApp(item.id, true);
    });
    cmdList.append(btn);
  });
}

btnCmd?.addEventListener('click', () => {
  if (!cmdDialog) return;
  cmdInput.value = '';
  renderCmdList('');
  cmdDialog.showModal();
  cmdInput.focus();
});

cmdInput?.addEventListener('input', () => renderCmdList(cmdInput.value));
cmdDialog?.addEventListener('click', (e) => {
  if (e.target === cmdDialog) cmdDialog.close();
});

window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (cmdDialog?.open) cmdDialog.close();
    else btnCmd?.click();
  }
});

// Theme Toggle
const savedTheme = localStorage.getItem('omnisuite.theme') || 'dark';
if (savedTheme === 'light') document.documentElement.classList.add('theme-light');

btnTheme?.addEventListener('click', () => {
  const isLight = document.documentElement.classList.toggle('theme-light');
  localStorage.setItem('omnisuite.theme', isLight ? 'light' : 'dark');
  window.OmniUI.toast(`Tema ${isLight ? 'claro' : 'oscuro'} activado.`);
});

// History / Android Back Button Support
window.addEventListener('popstate', () => {
  const hashId = window.location.hash.replace('#', '');
  if (hashId && window.AppModules[hashId]) openApp(hashId, false);
  else goHome(false);
});

window.addEventListener('load', () => {
  const hashId = window.location.hash.replace('#', '');
  if (hashId && window.AppModules[hashId]) openApp(hashId, false);
});

// PWA Install Prompt
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  btnInstall.classList.remove('hidden');
});

btnInstall.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  if (outcome === 'accepted') {
    btnInstall.classList.add('hidden');
    window.OmniUI.toast('¡Aplicación instalada en tu dispositivo!', 'success');
  }
  deferredPrompt = null;
});

window.addEventListener('appinstalled', () => {
  btnInstall.classList.add('hidden');
  deferredPrompt = null;
});

function updateNetworkStatus() {
  if (!offlineBadge) return;
  if (navigator.onLine) {
    offlineBadge.textContent = '● Online · Caché Lista';
    offlineBadge.className = 'badge-online';
  } else {
    offlineBadge.textContent = '● Offline Activo';
    offlineBadge.className = 'badge-offline';
  }
}
window.addEventListener('online', updateNetworkStatus);
window.addEventListener('offline', updateNetworkStatus);
updateNetworkStatus();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((error) => {
      console.error('Error Service Worker:', error);
    });
  });
}
