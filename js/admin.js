/* ===================================================
   JAIRO TOLOZA — admin.js
   Admin dashboard functionality
   =================================================== */

const ADMIN = (() => {

  const SESSION_KEY = 'jt_admin_session';
  const PASS_KEY    = 'jt_admin_pass';
  const DEFAULT_PASS = typeof CONFIG !== 'undefined' ? CONFIG.ADMIN.DEFAULT_PASS : 'JT2024Admin!';

  // ---- Simple hash (not cryptographic, just obfuscation) ----
  function hashPass(p) {
    let h = 0;
    for (let i = 0; i < p.length; i++) h = (Math.imul(31, h) + p.charCodeAt(i)) | 0;
    return h.toString(36);
  }

  function isLoggedIn() {
    return !!sessionStorage.getItem(SESSION_KEY);
  }

  function login(user, pass) {
    const cfg = typeof CONFIG !== 'undefined' ? CONFIG.ADMIN : null;
    const validUser = cfg ? cfg.USERNAME : 'administrador';
    const savedPass = localStorage.getItem(PASS_KEY) || hashPass(DEFAULT_PASS);
    return user === validUser && hashPass(pass) === savedPass;
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = 'login.html';
  }

  // ---- Data helpers ----
  function getAppointments() {
    return JSON.parse(localStorage.getItem('jt_appointments') || '[]');
  }

  function saveAppointments(arr) {
    localStorage.setItem('jt_appointments', JSON.stringify(arr));
  }

  function updateAppointment(id, updates) {
    const apps = getAppointments();
    const idx = apps.findIndex(a => a.id === id);
    if (idx === -1) return false;
    apps[idx] = { ...apps[idx], ...updates };
    saveAppointments(apps);
    return apps[idx];
  }

  function deleteAppointment(id) {
    const apps = getAppointments().filter(a => a.id !== id);
    saveAppointments(apps);
  }

  // ---- Format helpers ----
  function formatCOP(amount) {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(amount);
  }

  function formatDate(dateStr) {
    if (!dateStr) return '—';
    const [y,m,d] = dateStr.split('-').map(Number);
    const months = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
    return `${d} ${months[m-1]} ${y}`;
  }

  function statusBadge(status) {
    const map = {
      pending:   '<span class="badge badge-pending"><i class="fas fa-clock"></i> Pendiente</span>',
      completed: '<span class="badge badge-done"><i class="fas fa-check"></i> Completada</span>',
      cancelled: '<span class="badge badge-cancelled"><i class="fas fa-times"></i> Cancelada</span>'
    };
    return map[status] || map.pending;
  }

  // ---- Dashboard page ----
  function initDashboard() {
    // Guard
    if (!isLoggedIn()) { window.location.href = 'login.html'; return; }

    const apps = getAppointments();
    const today = new Date().toISOString().split('T')[0];

    // Stats
    const todayApps = apps.filter(a => a.date === today);
    const pending   = apps.filter(a => a.status === 'pending');
    const thisMonth = new Date().getMonth();
    const revenue   = apps.filter(a => a.status !== 'cancelled' && a.createdAt && new Date(a.createdAt).getMonth() === thisMonth)
                          .reduce((s, a) => s + (a.amount || 0), 0);
    const clients   = new Set(apps.map(a => a.clientEmail).filter(Boolean)).size;

    setText('stat-today', todayApps.length);
    setText('stat-pending', pending.length);
    setText('stat-revenue', formatCOP(revenue));
    setText('stat-clients', clients || apps.length);

    // Recent appointments table
    renderTable('recentTable', apps.slice(0, 8), true);

    // Top bar date
    const topDate = document.getElementById('topbarDate');
    if (topDate) {
      topDate.textContent = new Date().toLocaleDateString('es-CO', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
    }

    // Sidebar nav active
    setSidebarActive('nav-dashboard');

    // Sidebar toggle mobile
    initSidebarToggle();

    // Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', logout);

    // Modal close
    const modalClose = document.getElementById('modalClose');
    if (modalClose) modalClose.addEventListener('click', closeModal);
    const modalOverlay = document.getElementById('modalOverlay');
    if (modalOverlay) modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) closeModal(); });
  }

  // ---- Appointments page ----
  function initAppointments() {
    if (!isLoggedIn()) { window.location.href = 'login.html'; return; }

    const apps = getAppointments();
    renderTable('allTable', apps, false);
    setSidebarActive('nav-citas');
    initSidebarToggle();
    initFilters(apps);

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', logout);

    const topDate = document.getElementById('topbarDate');
    if (topDate) topDate.textContent = new Date().toLocaleDateString('es-CO', { weekday:'long', year:'numeric', month:'long', day:'numeric' });

    const modalClose = document.getElementById('modalClose');
    if (modalClose) modalClose.addEventListener('click', closeModal);
  }

  function renderTable(tableId, data, compact) {
    const tbody = document.querySelector(`#${tableId} tbody`);
    if (!tbody) return;

    if (!data.length) {
      tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><i class="fas fa-calendar-times"></i><p>No hay citas registradas aún.</p></div></td></tr>`;
      return;
    }

    tbody.innerHTML = data.map(a => `
      <tr data-id="${a.id}">
        <td><span class="td-name">${a.clientName || '—'}</span><br><span class="td-email">${a.clientEmail || ''}</span></td>
        <td>${a.servicioLabel || a.servicio || '—'}</td>
        <td>${formatDate(a.date)} ${a.time ? '· ' + a.time : ''}</td>
        <td>${formatCOP(a.amount || 0)}</td>
        <td>${statusBadge(a.status)}</td>
        <td><span class="td-ref">${(a.paymentRef || a.id || '').substring(0,14)}</span></td>
        <td>
          <div class="action-btns">
            <button class="action-btn view-btn" onclick="ADMIN.viewDetail('${a.id}')"><i class="fas fa-eye"></i></button>
            ${a.status === 'pending' ? `
              <button class="action-btn complete-btn" onclick="ADMIN.markComplete('${a.id}')"><i class="fas fa-check"></i></button>
              <button class="action-btn cancel-btn" onclick="ADMIN.markCancelled('${a.id}')"><i class="fas fa-times"></i></button>
            ` : ''}
          </div>
        </td>
      </tr>
    `).join('');
  }

  function initFilters(allApps) {
    const filterDate   = document.getElementById('filterDate');
    const filterStatus = document.getElementById('filterStatus');
    const filterBtn    = document.getElementById('filterBtn');
    if (!filterBtn) return;

    filterBtn.addEventListener('click', () => {
      let filtered = [...allApps];
      if (filterDate && filterDate.value) filtered = filtered.filter(a => a.date === filterDate.value);
      if (filterStatus && filterStatus.value) filtered = filtered.filter(a => a.status === filterStatus.value);
      renderTable('allTable', filtered, false);
    });

    const clearBtn = document.getElementById('clearFilterBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (filterDate) filterDate.value = '';
        if (filterStatus) filterStatus.value = '';
        renderTable('allTable', allApps, false);
      });
    }

    // Export CSV
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => exportCSV(allApps));
    }
  }

  function exportCSV(data) {
    const headers = ['ID','Nombre','Email','Teléfono','Servicio','Fecha','Hora','Monto','Estado','Ref Pago'];
    const rows = data.map(a => [
      a.id, a.clientName, a.clientEmail, a.clientPhone,
      a.servicioLabel, a.date, a.time, a.amount, a.status, a.paymentRef
    ].map(v => `"${v || ''}"`).join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `citas-jairotoloza-${new Date().toISOString().split('T')[0]}.csv`;
    a.click(); URL.revokeObjectURL(url);
  }

  // ---- Public actions (called from onclick) ----
  function viewDetail(id) {
    const app = getAppointments().find(a => a.id === id);
    if (!app) return;

    const modal = document.getElementById('modalOverlay');
    if (!modal) return;

    const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
    let dateLabel = '—';
    if (app.date) { const [y,m,d] = app.date.split('-').map(Number); dateLabel = `${d} de ${MONTHS[m-1]} de ${y}`; }

    document.getElementById('modalClientName').textContent  = app.clientName || '—';
    document.getElementById('modalService').textContent     = app.servicioLabel || app.servicio || '—';
    document.getElementById('modalDate').textContent        = `${dateLabel} · ${app.time || ''}`;
    document.getElementById('modalEmail').textContent       = app.clientEmail || '—';
    document.getElementById('modalPhone').textContent       = app.clientPhone || '—';
    document.getElementById('modalAmount').textContent      = formatCOP(app.amount || 0);
    document.getElementById('modalStatus').innerHTML        = statusBadge(app.status);
    document.getElementById('modalPayRef').textContent      = app.paymentRef || app.id || '—';
    document.getElementById('modalMotivo').textContent      = app.motivo || '—';

    const completeBtn = document.getElementById('modalCompleteBtn');
    const cancelBtn   = document.getElementById('modalCancelBtn');
    if (completeBtn) { completeBtn.style.display = app.status === 'pending' ? 'inline-flex' : 'none'; completeBtn.onclick = () => { markComplete(id); closeModal(); }; }
    if (cancelBtn)   { cancelBtn.style.display   = app.status === 'pending' ? 'inline-flex' : 'none'; cancelBtn.onclick   = () => { markCancelled(id); closeModal(); }; }

    modal.classList.add('open');
  }

  function markComplete(id) {
    updateAppointment(id, { status: 'completed' });
    refreshTableRow(id, 'completed');
    showToast('Cita marcada como completada.', 'success');
  }

  function markCancelled(id) {
    if (!confirm('¿Confirma que desea cancelar esta cita?')) return;
    updateAppointment(id, { status: 'cancelled' });

    // Free the slot
    const app = getAppointments().find(a => a.id === id);
    if (app && app.date && app.time) {
      const slots = JSON.parse(localStorage.getItem('jt_booked_slots') || '{}');
      if (slots[app.date]) {
        slots[app.date] = slots[app.date].filter(s => s !== app.time);
        localStorage.setItem('jt_booked_slots', JSON.stringify(slots));
      }
    }
    refreshTableRow(id, 'cancelled');
    showToast('Cita cancelada.', 'info');
  }

  function refreshTableRow(id, newStatus) {
    const rows = document.querySelectorAll(`tr[data-id="${id}"]`);
    rows.forEach(row => {
      const badge = row.querySelector('.badge');
      if (badge) {
        badge.outerHTML = statusBadge(newStatus).trim();
      }
      const actionBtns = row.querySelector('.action-btns');
      if (actionBtns) {
        actionBtns.querySelectorAll('.complete-btn, .cancel-btn').forEach(b => b.remove());
      }
    });
  }

  function closeModal() {
    const modal = document.getElementById('modalOverlay');
    if (modal) modal.classList.remove('open');
  }

  // ---- Settings page ----
  function initSettings() {
    if (!isLoggedIn()) { window.location.href = 'login.html'; return; }
    setSidebarActive('nav-config');
    initSidebarToggle();

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', logout);

    // Load current config from localStorage
    const savedCfg = JSON.parse(localStorage.getItem('jt_site_config') || '{}');
    ['cfgPhone','cfgEmail','cfgWhatsapp','cfgPayuMerchant','cfgPayuAccount','cfgSiteUrl'].forEach(id => {
      const el = document.getElementById(id);
      if (el && savedCfg[id]) el.value = savedCfg[id];
    });

    // Save site config
    const siteForm = document.getElementById('siteConfigForm');
    if (siteForm) {
      siteForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = {};
        ['cfgPhone','cfgEmail','cfgWhatsapp','cfgPayuMerchant','cfgPayuAccount','cfgSiteUrl'].forEach(id => {
          const el = document.getElementById(id);
          if (el) data[id] = el.value;
        });
        localStorage.setItem('jt_site_config', JSON.stringify(data));
        showToast('Configuración guardada. Recuerde actualizar config.js también.', 'success');
      });
    }

    // Change password
    const passForm = document.getElementById('passForm');
    if (passForm) {
      passForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const current = document.getElementById('currentPass').value;
        const newPass  = document.getElementById('newPass').value;
        const confirm  = document.getElementById('confirmPass').value;
        const cfg = typeof CONFIG !== 'undefined' ? CONFIG.ADMIN : null;
        const validUser = cfg ? cfg.USERNAME : 'administrador';

        if (!login(validUser, current)) {
          showToast('Contraseña actual incorrecta.', 'error'); return;
        }
        if (newPass.length < 8) {
          showToast('La nueva contraseña debe tener al menos 8 caracteres.', 'error'); return;
        }
        if (newPass !== confirm) {
          showToast('Las contraseñas no coinciden.', 'error'); return;
        }
        localStorage.setItem(PASS_KEY, hashPass(newPass));
        passForm.reset();
        showToast('Contraseña actualizada correctamente.', 'success');
      });
    }
  }

  // ---- Login page ----
  function initLogin() {
    if (isLoggedIn()) { window.location.href = 'dashboard.html'; return; }

    const form = document.getElementById('loginForm');
    const errorEl = document.getElementById('loginError');

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = document.getElementById('loginUser').value.trim();
        const pass = document.getElementById('loginPass').value;

        if (login(user, pass)) {
          sessionStorage.setItem(SESSION_KEY, '1');
          window.location.href = 'dashboard.html';
        } else {
          if (errorEl) { errorEl.textContent = 'Usuario o contraseña incorrectos.'; errorEl.classList.add('show'); }
          document.getElementById('loginPass').value = '';
        }
      });
    }

    // Add sample data for demo
    if (!localStorage.getItem('jt_appointments') || JSON.parse(localStorage.getItem('jt_appointments')).length === 0) {
      const samples = [
        { id:'JT-DEMO-001', clientName:'Carlos Andrés Mora', clientEmail:'camora@gmail.com', clientPhone:'3001234567', servicio:'consulta-presencial', servicioLabel:'Consulta Presencial', amount:180000, date: getRelativeDate(1), time:'09:00', motivo:'Proceso penal por accidente de tránsito.', paymentRef:'PAYU-TEST-001', paymentStatus:'approved', status:'pending', createdAt:Date.now()-3600000 },
        { id:'JT-DEMO-002', clientName:'Luz Marina Ríos', clientEmail:'lmrios@hotmail.com', clientPhone:'3107654321', servicio:'consulta-virtual', servicioLabel:'Consulta Virtual', amount:120000, date: getRelativeDate(2), time:'14:00', motivo:'Medida de aseguramiento de familiar.', paymentRef:'PAYU-TEST-002', paymentStatus:'approved', status:'pending', createdAt:Date.now()-7200000 },
        { id:'JT-DEMO-003', clientName:'Javier Ospina P.', clientEmail:'jospina@empresa.com', clientPhone:'3209876543', servicio:'consulta-urgente', servicioLabel:'Consulta Urgente', amount:300000, date: getRelativeDate(-3), time:'10:00', motivo:'Captura en flagrancia.', paymentRef:'PAYU-TEST-003', paymentStatus:'approved', status:'completed', createdAt:Date.now()-86400000*3 },
        { id:'JT-DEMO-004', clientName:'Patricia Guerrero V.', clientEmail:'pguerrero@gmail.com', clientPhone:'3154567890', servicio:'consulta-presencial', servicioLabel:'Consulta Presencial', amount:180000, date: getRelativeDate(4), time:'11:00', motivo:'Recurso de apelación sentencia condenatoria.', paymentRef:'PAYU-TEST-004', paymentStatus:'approved', status:'pending', createdAt:Date.now()-172800000 },
        { id:'JT-DEMO-005', clientName:'Roberto Sánchez C.', clientEmail:'robsanchez@live.com', clientPhone:'3018883344', servicio:'consulta-presencial', servicioLabel:'Consulta Presencial', amount:180000, date: getRelativeDate(-1), time:'15:00', motivo:'Delito de violencia intrafamiliar.', paymentRef:'PAYU-TEST-005', paymentStatus:'approved', status:'cancelled', createdAt:Date.now()-86400000 }
      ];
      localStorage.setItem('jt_appointments', JSON.stringify(samples));
    }
  }

  function getRelativeDate(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  }

  // ---- Utilities ----
  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function setSidebarActive(navId) {
    document.querySelectorAll('.sidebar-nav a').forEach(a => a.classList.remove('active'));
    const el = document.getElementById(navId);
    if (el) el.classList.add('active');
  }

  function initSidebarToggle() {
    const toggleBtn = document.getElementById('sidebarToggleBtn');
    const sidebar   = document.querySelector('.admin-sidebar');
    if (!toggleBtn || !sidebar) return;
    toggleBtn.addEventListener('click', () => sidebar.classList.toggle('open'));
    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!sidebar.contains(e.target) && !toggleBtn.contains(e.target)) {
        sidebar.classList.remove('open');
      }
    });
  }

  function showToast(msg, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const icons = { success:'fa-check-circle', error:'fa-exclamation-circle', info:'fa-info-circle' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fas ${icons[type] || icons.info} ${type}"></i>${msg}<span class="toast-dismiss"><i class="fas fa-times"></i></span>`;
    container.appendChild(toast);
    toast.querySelector('.toast-dismiss').addEventListener('click', () => toast.remove());
    setTimeout(() => { if (toast.parentNode) toast.remove(); }, 4000);
  }

  // Public API
  return { initLogin, initDashboard, initAppointments, initSettings, viewDetail, markComplete, markCancelled, showToast, logout };
})();

// Make accessible globally for onclick attributes
window.ADMIN = ADMIN;
