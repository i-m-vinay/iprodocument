/**
 * I-Pro Solutions - Services Module
 * Handles Service Master CRUD operations and UI
 */

const Services = {
  searchTerm: '',
  filterCategory: '',

  getCategories() {
    const services = Storage.getServices();
    return [...new Set(services.map(s => s.category).filter(Boolean))].sort();
  },

  render() {
    const services = Storage.getServices();
    let filtered = services;
    if (this.searchTerm) {
      const q = this.searchTerm.toLowerCase();
      filtered = filtered.filter(s =>
        s.name.toLowerCase().includes(q) ||
        (s.description || '').toLowerCase().includes(q) ||
        (s.category || '').toLowerCase().includes(q)
      );
    }
    if (this.filterCategory) {
      filtered = filtered.filter(s => s.category === this.filterCategory);
    }

    const categories = this.getCategories();
    const container = Utils.el('services-view');
    if (!container) return;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Service Master</h1>
          <p class="page-subtitle">${services.length} service${services.length !== 1 ? 's' : ''} configured</p>
        </div>
        <button onclick="Services.openForm()" class="btn btn-primary" id="add-service-btn">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
          Add Service
        </button>
      </div>

      <div class="card mb-6">
        <div class="flex gap-3 flex-wrap">
          <div class="search-box flex-1">
            <svg xmlns="http://www.w3.org/2000/svg" class="search-icon w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"/></svg>
            <input type="text" id="service-search" placeholder="Search services…" class="search-input" value="${this.searchTerm}" oninput="Services.search(this.value)">
          </div>
          <select class="form-input w-auto" onchange="Services.filterBy(this.value)">
            <option value="">All Categories</option>
            ${categories.map(c => `<option value="${c}" ${c === this.filterCategory ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
      </div>

      ${filtered.length === 0 ? this.emptyState() : `
      <div class="card overflow-hidden">
        <div class="overflow-x-auto">
          <table class="data-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Category</th>
                <th>Rate (excl. tax)</th>
                <th>GST %</th>
                <th>Rate (incl. GST)</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map(s => this.serviceRow(s)).join('')}
            </tbody>
          </table>
        </div>
      </div>`}
    `;
  },

  serviceRow(s) {
    const incl = s.price * (1 + s.taxRate / 100);
    return `
      <tr>
        <td>
          <div class="font-semibold text-primary">${Utils.sanitize(s.name)}</div>
          <div class="text-sm text-muted max-w-xs truncate">${Utils.sanitize(s.description || '—')}</div>
        </td>
        <td><span class="badge badge-info">${Utils.sanitize(s.category || '—')}</span></td>
        <td class="font-mono">${Utils.formatCurrency(s.price)}</td>
        <td><span class="badge badge-warning">${s.taxRate}%</span></td>
        <td class="font-mono font-semibold">${Utils.formatCurrency(incl)}</td>
        <td>
          <div class="flex items-center justify-end gap-2">
            <button onclick="Services.openForm('${s.id}')" class="icon-btn" title="Edit">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
            </button>
            <button onclick="Services.confirmDelete('${s.id}', '${Utils.sanitize(s.name).replace(/'/g, "\\'")}')" class="icon-btn text-red-500" title="Delete">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
          </div>
        </td>
      </tr>
    `;
  },

  emptyState() {
    return `
      <div class="empty-state">
        <div class="empty-icon">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
        </div>
        <h3 class="empty-title">No services found</h3>
        <p class="empty-desc">Add your first service to use in documents.</p>
        ${!this.searchTerm ? `<button onclick="Services.openForm()" class="btn btn-primary mt-4">Add Service</button>` : ''}
      </div>
    `;
  },

  search(term) {
    this.searchTerm = term.toLowerCase();
    this.render();
  },

  filterBy(category) {
    this.filterCategory = category;
    this.render();
  },

  openForm(id = null) {
    const svc = id ? Storage.getServiceById(id) : null;
    const title = svc ? 'Edit Service' : 'Add New Service';
    const categories = ['Trademark', 'Copyright', 'Patent', 'Design', 'ISO', 'MSME', 'Startup', 'Legal', 'IP', 'Other'];

    const formHTML = `
      <form id="service-form" class="grid grid-cols-1 gap-4 sm:grid-cols-2" onsubmit="Services.save(event)">
        <div class="form-group sm:col-span-2">
          <label class="form-label">Service Name <span class="text-red-500">*</span></label>
          <input type="text" id="sf-name" class="form-input" value="${svc?.name || ''}" placeholder="e.g. Trademark Registration" required>
        </div>
        <div class="form-group sm:col-span-2">
          <label class="form-label">Description</label>
          <textarea id="sf-desc" class="form-input form-textarea" rows="3" placeholder="Brief description of the service…">${svc?.description || ''}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Unit Price (₹) <span class="text-red-500">*</span></label>
          <input type="number" id="sf-price" class="form-input" value="${svc?.price || ''}" placeholder="7500" min="0" step="0.01" required>
        </div>
        <div class="form-group">
          <label class="form-label">GST Rate (%) <span class="text-red-500">*</span></label>
          <select id="sf-tax" class="form-input form-select" required>
            <option value="0" ${svc?.taxRate === 0 ? 'selected' : ''}>0% (Exempt)</option>
            <option value="5" ${svc?.taxRate === 5 ? 'selected' : ''}>5%</option>
            <option value="12" ${svc?.taxRate === 12 ? 'selected' : ''}>12%</option>
            <option value="18" ${(!svc || svc?.taxRate === 18) ? 'selected' : ''}>18%</option>
            <option value="28" ${svc?.taxRate === 28 ? 'selected' : ''}>28%</option>
          </select>
        </div>
        <div class="form-group sm:col-span-2">
          <label class="form-label">Category</label>
          <select id="sf-category" class="form-input form-select">
            ${categories.map(c => `<option value="${c}" ${c === (svc?.category || 'Trademark') ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
        <input type="hidden" id="sf-id" value="${svc?.id || ''}">
        <div class="sm:col-span-2 flex justify-end gap-3 pt-2">
          <button type="button" onclick="App.closeSlidePanel()" class="btn btn-secondary">Cancel</button>
          <button type="submit" class="btn btn-primary">${svc ? 'Update Service' : 'Save Service'}</button>
        </div>
      </form>
    `;

    App.openSlidePanel(title, formHTML);
  },

  save(e) {
    e.preventDefault();
    const id = Utils.el('sf-id')?.value;
    const service = {
      id: id || null,
      name: Utils.el('sf-name').value.trim(),
      description: Utils.el('sf-desc').value.trim(),
      price: parseFloat(Utils.el('sf-price').value),
      taxRate: parseInt(Utils.el('sf-tax').value),
      category: Utils.el('sf-category').value,
    };
    Storage.saveService(service);
    App.closeSlidePanel();
    this.render();
    Utils.showToast(id ? 'Service updated!' : 'Service added!', 'success');
  },

  confirmDelete(id, name) {
    Utils.showModal(
      'Delete Service',
      `<p>Delete <strong>${name}</strong>? This cannot be undone.</p>`,
      () => { Storage.deleteService(id); this.render(); Utils.showToast('Service deleted.', 'info'); },
      'Delete', 'btn-danger'
    );
  },
};

window.Services = Services;
