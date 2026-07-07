// Global State
let insumos = [];
let activeTab = 'tab-lotes';

// Toast Notification Helper
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let icon = '✅';
  if (type === 'error') icon = '❌';
  if (type === 'warning') icon = '⚠️';

  toast.innerHTML = `<span>${icon}</span><span>${message}</span>`;
  container.appendChild(toast);

  // Automatically remove toast after 4s
  setTimeout(() => {
    toast.style.animation = 'toastEnter 0.25s reverse ease-in';
    setTimeout(() => toast.remove(), 250);
  }, 4000);
}

// Format Date Utility
function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  const date = new Date(dateStr);
  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

// Fetch and Render Insumos
async function loadInsumos() {
  try {
    const search = document.getElementById('search-input').value;
    const category = document.getElementById('category-filter').value;
    const critical = document.getElementById('critical-stock-filter').checked;

    let url = '/api/v1/insumos?';
    if (search) url += `buscar=${encodeURIComponent(search)}&`;
    if (category) url += `categoria=${encodeURIComponent(category)}&`;
    if (critical) url += `stockCritico=true&`;

    const res = await fetch(url);
    const result = await res.json();

    if (result.success) {
      insumos = result.data;
      renderInsumosTable();
      populateDropdowns();
      updateStats();
    } else {
      showToast(result.message || 'Error al cargar insumos', 'error');
    }
  } catch (error) {
    console.error('Error loading insumos:', error);
    showToast('No se pudo conectar con el servidor', 'error');
  }
}

// Render Insumos Table
function renderInsumosTable() {
  const tbody = document.getElementById('insumos-tbody');
  
  if (insumos.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center empty-list-text">No se encontraron insumos médicos.</td></tr>`;
    return;
  }

  tbody.innerHTML = insumos.map(insumo => {
    const isCritical = insumo.stockActual <= insumo.stockMinimo;
    const statusBadge = isCritical 
      ? `<span class="badge badge-critico">Stock Crítico</span>` 
      : `<span class="badge badge-normal">Abastecido</span>`;

    return `
      <tr id="row-${insumo._id}">
        <td class="font-mono" style="font-size: 0.8rem; font-weight:600;">${insumo.codigoInstitucional}</td>
        <td>
          <div style="font-weight: 600;">${insumo.nombreComercial}</div>
          <div style="font-size: 0.75rem; color: var(--text-muted);">${insumo.nombreGenerico}</div>
        </td>
        <td><span class="badge-cat">${insumo.categoria}</span></td>
        <td><span style="font-size: 0.8rem; color: var(--text-muted);">${insumo.ubicacion}</span></td>
        <td class="text-right font-mono">${insumo.stockMinimo}</td>
        <td class="text-right font-mono" style="font-weight: 700; color: ${isCritical ? 'var(--danger)' : 'var(--success)'};">${insumo.stockActual}</td>
        <td class="text-center">${statusBadge}</td>
        <td class="text-center">
          <button class="btn btn-secondary btn-icon" onclick="copyId('${insumo._id}')" title="Copiar ID del insumo">Copiar ID</button>
        </td>
      </tr>
    `;
  }).join('');
}

// Copy ID to clipboard helper
function copyId(id) {
  navigator.clipboard.writeText(id);
  showToast('ID copiado al portapapeles', 'success');
}

// Populate Select Dropdowns
function populateDropdowns() {
  const loteSelect = document.getElementById('lote-insumo-select');
  const salidaSelect = document.getElementById('salida-insumo-select');

  const options = insumos.map(insumo => 
    `<option value="${insumo._id}">${insumo.nombreComercial} (Stock: ${insumo.stockActual})</option>`
  ).join('');

  loteSelect.innerHTML = `<option value="">Seleccione un insumo...</option>` + options;
  salidaSelect.innerHTML = `<option value="">Seleccione un insumo...</option>` + options;
}

// Update Stats Cards
function updateStats() {
  document.getElementById('stat-total-insumos').textContent = insumos.length;
  
  const criticalCount = insumos.filter(i => i.stockActual <= i.stockMinimo).length;
  const criticalCard = document.getElementById('card-stock-critico');
  document.getElementById('stat-stock-critico').textContent = criticalCount;
  
  if (criticalCount > 0) {
    criticalCard.classList.add('critical');
  } else {
    criticalCard.classList.remove('critical');
  }
}

// Fetch and Render Expiry Alerts
async function loadExpiryAlertas() {
  try {
    const res = await fetch('/api/v1/lotes/alertas-vencimiento');
    const result = await res.json();
    
    if (result.success) {
      const list = document.getElementById('expiry-alerts-list');
      const countEl = document.getElementById('stat-lotes-vencer');
      
      const lotesCriticos = result.data;
      countEl.textContent = lotesCriticos.length;
      
      const card = document.getElementById('card-vencimientos');
      if (lotesCriticos.length > 0) {
        card.classList.add('warning');
      } else {
        card.classList.remove('warning');
      }

      if (lotesCriticos.length === 0) {
        list.innerHTML = `<p class="empty-list-text">No hay alertas de vencimiento críticas.</p>`;
        return;
      }

      const hoy = new Date();
      list.innerHTML = lotesCriticos.map(lote => {
        const insumoName = lote.insumoId 
          ? `${lote.insumoId.nombreComercial}` 
          : 'Insumo Desconocido';
        
        const fVence = new Date(lote.fechaVencimiento);
        const diffTime = fVence - hoy;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        const isExpired = diffDays <= 0;
        const isCritical = diffDays <= 30;

        return `
          <div class="alert-item ${isCritical || isExpired ? 'alert-item-critical' : ''}">
            <div class="alert-info">
              <h5>Lote: ${lote.numeroLote}</h5>
              <p>${insumoName}</p>
              <p>Stock Lote: <strong>${lote.cantidadActual} unid.</strong></p>
              <p style="font-size: 0.7rem; opacity: 0.7;">Vence: ${formatDate(lote.fechaVencimiento)}</p>
            </div>
            <div class="alert-days">
              ${isExpired ? 'VENCIDO' : `${diffDays} días`}
            </div>
          </div>
        `;
      }).join('');
    }
  } catch (error) {
    console.error('Error loading expiry alerts:', error);
  }
}

// Fetch and Render Movements Timeline
async function loadMovements() {
  try {
    const res = await fetch('/api/v1/movimientos');
    const result = await res.json();
    
    if (result.success) {
      const timeline = document.getElementById('movements-timeline');
      const movements = result.data;

      if (!movements || movements.length === 0) {
        timeline.innerHTML = `<p class="empty-list-text">No hay movimientos registrados.</p>`;
        return;
      }

      timeline.innerHTML = movements.map(mov => {
        const isIn = mov.tipo === 'Entrada por proveedor' || mov.tipo === 'Ajuste manual';
        const insumoName = mov.insumoId ? mov.insumoId.nombreComercial : 'Insumo Eliminado';
        
        return `
          <div class="movement-card">
            <div class="movement-card-header">
              <span class="m-type ${isIn ? 'm-type-in' : 'm-type-out'}">
                ${isIn ? '📥 Entrada' : '📤 Salida'}
              </span>
              <span class="m-qty ${isIn ? 'm-type-in' : 'm-type-out'}">
                ${isIn ? '+' : '-'}${mov.cantidad}
              </span>
            </div>
            <div class="m-info">${insumoName}</div>
            <div class="m-dest">Origen/Destino: <strong>${mov.destinoOrigen}</strong></div>
            <div class="m-date">${formatDate(mov.fecha)} ${new Date(mov.fecha).toLocaleTimeString('es-ES', {hour: '2-digit', minute:'2-digit'})}</div>
          </div>
        `;
      }).join('');
    }
  } catch (error) {
    console.error('Error loading movements:', error);
  }
}

// Initialize Application Events
document.addEventListener('DOMContentLoaded', () => {
  // Load initial data
  loadInsumos();
  loadExpiryAlertas();
  loadMovements();

  // Tab Switching
  const tabButtons = document.querySelectorAll('.tab-btn');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      
      btn.classList.add('active');
      const targetTab = btn.getAttribute('data-tab');
      document.getElementById(targetTab).classList.add('active');
      activeTab = targetTab;

      // Reload tab context data
      if (targetTab === 'tab-lotes') loadExpiryAlertas();
      if (targetTab === 'tab-movimientos') loadMovements();
    });
  });

  // Filters Events
  document.getElementById('search-input').addEventListener('input', loadInsumos);
  document.getElementById('category-filter').addEventListener('change', loadInsumos);
  document.getElementById('critical-stock-filter').addEventListener('change', loadInsumos);

  // Insumo Modal controls
  const insumoModal = document.getElementById('insumo-modal');
  document.getElementById('btn-open-insumo-modal').addEventListener('click', () => {
    insumoModal.classList.add('active');
  });
  
  const closeModal = () => {
    insumoModal.classList.remove('active');
    document.getElementById('form-insumo').reset();
  };
  
  document.getElementById('btn-close-insumo-modal').addEventListener('click', closeModal);
  document.getElementById('btn-cancel-insumo-modal').addEventListener('click', closeModal);
  
  // Submit Insumo Form
  document.getElementById('form-insumo').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
      codigoInstitucional: document.getElementById('insumo-codigo').value,
      categoria: document.getElementById('insumo-categoria').value,
      nombreComercial: document.getElementById('insumo-comercial').value,
      nombreGenerico: document.getElementById('insumo-generico').value,
      presentacion: document.getElementById('insumo-presentacion').value,
      stockMinimo: parseInt(document.getElementById('insumo-stockmin').value, 10),
      ubicacion: document.getElementById('insumo-ubicacion').value
    };

    try {
      const res = await fetch('/api/v1/insumos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await res.json();
      
      if (result.success) {
        showToast('Insumo médico creado exitosamente', 'success');
        closeModal();
        loadInsumos();
      } else {
        showToast(result.message || 'Error al crear insumo', 'error');
      }
    } catch (err) {
      showToast('Error de conexión', 'error');
    }
  });

  // Submit Lote Form
  document.getElementById('form-lote').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
      insumoId: document.getElementById('lote-insumo-select').value,
      numeroLote: document.getElementById('lote-numero').value,
      cantidadInicial: parseInt(document.getElementById('lote-cantidad').value, 10),
      fechaFabricacion: document.getElementById('lote-fabricacion').value,
      fechaVencimiento: document.getElementById('lote-vencimiento').value
    };

    try {
      const res = await fetch('/api/v1/lotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await res.json();

      if (result.success) {
        showToast('Lote registrado y stock general incrementado', 'success');
        document.getElementById('form-lote').reset();
        loadInsumos();
        loadExpiryAlertas();
      } else {
        showToast(result.message || 'Error al registrar lote', 'error');
      }
    } catch (err) {
      showToast('Error de conexión', 'error');
    }
  });

  // Submit Salida FIFO Form
  document.getElementById('form-salida').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
      insumoId: document.getElementById('salida-insumo-select').value,
      cantidad: parseInt(document.getElementById('salida-cantidad').value, 10),
      destinoOrigen: document.getElementById('salida-destino').value
    };

    try {
      const res = await fetch('/api/v1/movimientos/salida', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await res.json();

      if (result.success) {
        showToast('Salida FIFO procesada correctamente', 'success');
        document.getElementById('form-salida').reset();
        loadInsumos();
        loadExpiryAlertas();
      } else {
        showToast(result.message || 'Error al realizar salida', 'error');
      }
    } catch (err) {
      showToast('Error de conexión', 'error');
    }
  });
});

// Expose copyId globally
window.copyId = copyId;
