/**
 * I-Pro Solutions - Documents Module
 * Core document builder, history, and management
 */

const Documents = {
  searchTerm: '',
  filterType: '',
  filterStatus: '',
  lineItems: [],
  editingId: null,
  gstMode: 'intra', // 'intra' (CGST+SGST) or 'inter' (IGST)

  // ─── DOCUMENT LIST VIEW ──────────────────────────────────
  render() {
    const docs = Storage.getDocuments();
    let filtered = docs;
    if (this.searchTerm) {
      const q = this.searchTerm.toLowerCase();
      filtered = filtered.filter(d =>
        (d.docNumber || '').toLowerCase().includes(q) ||
        (d.clientName || '').toLowerCase().includes(q) ||
        (d.remarks || '').toLowerCase().includes(q)
      );
    }
    if (this.filterType) filtered = filtered.filter(d => d.type === this.filterType);
    if (this.filterStatus) filtered = filtered.filter(d => d.status === this.filterStatus);

    // Sort newest first
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const container = Utils.el('documents-view');
    if (!container) return;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Documents</h1>
          <p class="page-subtitle">${docs.length} document${docs.length !== 1 ? 's' : ''} total</p>
        </div>
        <div class="flex gap-2 flex-wrap">
          <button onclick="Documents.openBuilder(null,null,'quotation')" class="btn btn-outline text-sm">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
            Quotation
          </button>
          <button onclick="Documents.openBuilder(null,null,'proforma')" class="btn btn-outline text-sm">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
            Proforma
          </button>
          <button onclick="Documents.openBuilder(null,null,'invoice')" class="btn btn-primary text-sm">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
            Tax Invoice
          </button>
        </div>
      </div>

      <div class="card mb-6">
        <div class="flex gap-3 flex-wrap">
          <div class="search-box flex-1">
            <svg xmlns="http://www.w3.org/2000/svg" class="search-icon w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"/></svg>
            <input type="text" id="doc-search" placeholder="Search by number, client, remarks…" class="search-input" value="${this.searchTerm}" oninput="Documents.search(this.value)">
          </div>
          <select class="form-input w-auto" onchange="Documents.setFilter('type', this.value)">
            <option value="">All Types</option>
            <option value="quotation" ${this.filterType === 'quotation' ? 'selected' : ''}>Quotation</option>
            <option value="proforma" ${this.filterType === 'proforma' ? 'selected' : ''}>Proforma</option>
            <option value="invoice" ${this.filterType === 'invoice' ? 'selected' : ''}>Invoice</option>
          </select>
          <select class="form-input w-auto" onchange="Documents.setFilter('status', this.value)">
            <option value="">All Status</option>
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="accepted">Accepted</option>
            <option value="paid">Paid</option>
            <option value="converted">Converted</option>
          </select>
        </div>
      </div>

      ${filtered.length === 0 ? this.listEmptyState() : `
      <div class="card overflow-hidden">
        <div class="overflow-x-auto">
          <table class="data-table">
            <thead>
              <tr>
                <th>Document</th>
                <th>Client</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map(d => this.documentRow(d)).join('')}
            </tbody>
          </table>
        </div>
      </div>`}
    `;
  },

  documentRow(d) {
    const typeColors = { quotation: 'badge-info', proforma: 'badge-warning', invoice: 'badge-success' };
    return `
      <tr>
        <td>
          <div class="font-mono font-semibold text-primary">${Utils.sanitize(d.docNumber)}</div>
          <div class="text-xs text-muted">
            <span class="badge ${typeColors[d.type]} text-xs">${Utils.docTypeName(d.type)}</span>
          </div>
        </td>
        <td>
          <div class="font-medium">${Utils.sanitize(d.clientName || '—')}</div>
          <div class="text-sm text-muted">${Utils.sanitize(d.clientCompany || '')}</div>
        </td>
        <td class="text-sm">${Utils.formatDateShort(d.date)}</td>
        <td class="font-mono font-semibold">${Utils.formatCurrency(d.totals?.grandTotal || 0)}</td>
        <td>${Utils.statusBadge(d.status)}</td>
        <td>
          <div class="flex items-center justify-end gap-1">
            <button onclick="Documents.preview('${d.id}')" class="icon-btn text-blue-500" title="Preview">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
            </button>
            <button onclick="Documents.openBuilder('${d.id}')" class="icon-btn" title="Edit">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
            </button>
            <button onclick="PDFExport.download('${d.id}')" class="icon-btn text-emerald-500" title="Download PDF">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
            </button>
            ${d.type !== 'invoice' ? `
            <button onclick="Documents.convert('${d.id}')" class="icon-btn text-purple-500" title="Convert">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
            </button>` : ''}
            <button onclick="Documents.confirmDelete('${d.id}', '${Utils.sanitize(d.docNumber)}')" class="icon-btn text-red-500" title="Delete">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
          </div>
        </td>
      </tr>
    `;
  },

  listEmptyState() {
    return `
      <div class="empty-state">
        <div class="empty-icon">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
        </div>
        <h3 class="empty-title">No documents yet</h3>
        <p class="empty-desc">Create your first quotation, proforma, or invoice.</p>
        <button onclick="Documents.openBuilder(null,null,'quotation')" class="btn btn-primary mt-4">Create Quotation</button>
      </div>
    `;
  },

  search(term) { this.searchTerm = term.toLowerCase(); this.render(); },
  setFilter(key, val) {
    if (key === 'type') this.filterType = val;
    if (key === 'status') this.filterStatus = val;
    this.render();
  },

  // ─── DOCUMENT BUILDER ────────────────────────────────────
  openBuilder(id = null, clientId = null, type = 'quotation') {
    this.editingId = id;
    const doc = id ? Storage.getDocumentById(id) : null;
    const docType = doc?.type || type;
    this.lineItems = doc?.lineItems ? JSON.parse(JSON.stringify(doc.lineItems)) : [];
    this.gstMode = doc?.gstMode || 'intra';
    if (this.lineItems.length === 0) this.addEmptyRow();

    const clients = Storage.getClients();
    const settings = Storage.getSettings();

    const container = Utils.el('builder-view');
    if (!container) return;
    App.navigate('builder');

    const typeLabels = { quotation: 'Quotation', proforma: 'Proforma Invoice', invoice: 'Tax Invoice' };

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">${doc ? 'Edit ' : 'New '}${typeLabels[docType]}</h1>
          ${doc ? `<p class="page-subtitle font-mono">${doc.docNumber}</p>` : '<p class="page-subtitle">Fill in the details and add services</p>'}
        </div>
        <div class="flex gap-2">
          <button onclick="App.navigate('documents')" class="btn btn-secondary">← Back</button>
          <button onclick="Documents.saveDraft()" class="btn btn-outline">Save Draft</button>
          <button onclick="Documents.saveDocument()" class="btn btn-primary">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"/></svg>
            Save & Generate
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- LEFT: Form -->
        <div class="lg:col-span-2 space-y-6">

          <!-- Document Info -->
          <div class="card">
            <h2 class="card-title mb-4">Document Details</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="form-group">
                <label class="form-label">Document Type</label>
                <select id="doc-type" class="form-input form-select" onchange="Documents.changeType(this.value)">
                  <option value="quotation" ${docType === 'quotation' ? 'selected' : ''}>Quotation</option>
                  <option value="proforma" ${docType === 'proforma' ? 'selected' : ''}>Proforma Invoice</option>
                  <option value="invoice" ${docType === 'invoice' ? 'selected' : ''}>Tax Invoice</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Date <span class="text-red-500">*</span></label>
                <input type="date" id="doc-date" class="form-input" value="${doc?.date || Utils.todayISO()}" required>
              </div>
              <div class="form-group">
                <label class="form-label">Validity / Due Date</label>
                <input type="date" id="doc-due" class="form-input" value="${doc?.dueDate || Utils.addDays(Utils.todayISO(), 30)}">
              </div>
              <div class="form-group">
                <label class="form-label">Reference No.</label>
                <input type="text" id="doc-ref" class="form-input" value="${doc?.reference || ''}" placeholder="Optional reference">
              </div>
              <div class="form-group sm:col-span-2">
                <label class="form-label">Remarks / Subject</label>
                <input type="text" id="doc-remarks" class="form-input" value="${doc?.remarks || ''}" placeholder="e.g. Trademark Registration for ABC Brand">
              </div>
            </div>
          </div>

          <!-- Client -->
          <div class="card">
            <div class="flex items-center justify-between mb-4">
              <h2 class="card-title">Client Details</h2>
              <button onclick="Clients.openForm()" class="btn btn-outline text-xs">+ New Client</button>
            </div>
            <div class="form-group mb-4">
              <label class="form-label">Select Client <span class="text-red-500">*</span></label>
              <select id="doc-client" class="form-input form-select" onchange="Documents.onClientChange(this.value)" required>
                <option value="">— Select a client —</option>
                ${clients.map(c => `<option value="${c.id}" ${(doc?.clientId === c.id || clientId === c.id) ? 'selected' : ''}>${c.name}${c.company ? ' – ' + c.company : ''}</option>`).join('')}
              </select>
            </div>
            <div id="client-preview" class="hidden">
              <!-- Filled dynamically -->
            </div>
          </div>

          <!-- Service Table -->
          <div class="card">
            <div class="flex items-center justify-between mb-4">
              <h2 class="card-title">Services</h2>
              <div class="flex gap-2">
                <select id="service-picker" class="form-input form-select text-sm w-64" onchange="Documents.addServiceFromPicker(this.value)">
                  <option value="">+ Add from Service Master</option>
                  ${Storage.getServices().map(s => `<option value="${s.id}">${s.name} – ${Utils.formatCurrency(s.price)}</option>`).join('')}
                </select>
                <button onclick="Documents.addEmptyRow(true)" class="btn btn-outline text-sm">+ Custom Row</button>
              </div>
            </div>
            <div class="overflow-x-auto">
              <table class="data-table" id="line-items-table">
                <thead>
                  <tr>
                    <th class="w-8">#</th>
                    <th>Service / Description</th>
                    <th class="w-20">Qty</th>
                    <th class="w-28">Rate (₹)</th>
                    <th class="w-24">GST %</th>
                    <th class="w-28">Amount</th>
                    <th class="w-16"></th>
                  </tr>
                </thead>
                <tbody id="line-items-body">
                  <!-- Rendered by renderLineItems() -->
                </tbody>
              </table>
            </div>
          </div>

          <!-- Notes -->
          <div class="card">
            <h2 class="card-title mb-4">Additional Information</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="form-group sm:col-span-2">
                <label class="form-label">Terms & Conditions</label>
                <textarea id="doc-terms" class="form-input form-textarea" rows="4">${doc?.terms || settings[`terms${docType.charAt(0).toUpperCase() + docType.slice(1)}`] || ''}</textarea>
              </div>
              <div class="form-group sm:col-span-2">
                <label class="form-label">Internal Notes (not printed)</label>
                <textarea id="doc-internal" class="form-input form-textarea" rows="2">${doc?.internalNotes || ''}</textarea>
              </div>
            </div>
          </div>

        </div>

        <!-- RIGHT: Summary -->
        <div class="space-y-6">
          <div class="card sticky top-24">
            <h2 class="card-title mb-4">GST & Summary</h2>
            <div class="form-group mb-4">
              <label class="form-label">GST Type</label>
              <div class="flex gap-2">
                <button onclick="Documents.setGSTMode('intra')" id="gst-intra" class="btn ${this.gstMode === 'intra' ? 'btn-primary' : 'btn-outline'} flex-1 text-sm">
                  CGST + SGST
                </button>
                <button onclick="Documents.setGSTMode('inter')" id="gst-inter" class="btn ${this.gstMode === 'inter' ? 'btn-primary' : 'btn-outline'} flex-1 text-sm">
                  IGST
                </button>
              </div>
            </div>

            <div class="space-y-2 text-sm">
              <div class="flex justify-between py-1">
                <span class="text-muted">Subtotal</span>
                <span id="sum-subtotal" class="font-mono">₹0.00</span>
              </div>
              <div id="gst-lines">
                <!-- GST breakdown -->
              </div>
              <div class="flex justify-between py-1">
                <span class="text-muted">Round Off</span>
                <span id="sum-roundoff" class="font-mono">₹0.00</span>
              </div>
              <div class="divider"></div>
              <div class="flex justify-between py-2 font-bold text-base">
                <span>Grand Total</span>
                <span id="sum-grand" class="font-mono text-primary">₹0.00</span>
              </div>
            </div>

            <div class="mt-4 p-3 rounded-lg bg-surface-2 text-xs text-muted leading-relaxed">
              <span class="font-semibold text-primary block mb-1">Amount in Words:</span>
              <span id="sum-words">—</span>
            </div>

            <div class="mt-4 space-y-2">
              <div class="form-group">
                <label class="form-label text-xs">Status</label>
                <select id="doc-status" class="form-input form-select text-sm">
                  <option value="draft" ${(doc?.status || 'draft') === 'draft' ? 'selected' : ''}>Draft</option>
                  <option value="sent" ${doc?.status === 'sent' ? 'selected' : ''}>Sent</option>
                  <option value="accepted" ${doc?.status === 'accepted' ? 'selected' : ''}>Accepted</option>
                  <option value="rejected" ${doc?.status === 'rejected' ? 'selected' : ''}>Rejected</option>
                  ${docType === 'invoice' ? `
                  <option value="paid" ${doc?.status === 'paid' ? 'selected' : ''}>Paid</option>
                  <option value="partial" ${doc?.status === 'partial' ? 'selected' : ''}>Partial</option>
                  <option value="unpaid" ${doc?.status === 'unpaid' ? 'selected' : ''}>Unpaid</option>
                  ` : ''}
                </select>
              </div>
              <button onclick="Documents.saveDocument()" class="btn btn-primary w-full">Save Document</button>
              ${doc ? `<button onclick="PDFExport.download('${doc.id}')" class="btn btn-outline w-full">Download PDF</button>
              <button onclick="Documents.preview('${doc.id}')" class="btn btn-outline w-full">Preview Document</button>` : ''}
            </div>
          </div>
        </div>
      </div>
    `;

    this.renderLineItems();
    this.recalculate();

    // Pre-fill client if specified
    const clientEl = Utils.el('doc-client');
    if (clientId && clientEl) {
      clientEl.value = clientId;
      this.onClientChange(clientId);
    } else if (doc?.clientId) {
      this.onClientChange(doc.clientId);
    }
  },

  changeType(type) {
    const settings = Storage.getSettings();
    const termKey = `terms${type.charAt(0).toUpperCase() + type.slice(1)}`;
    const termsEl = Utils.el('doc-terms');
    if (termsEl && !termsEl.dataset.modified) {
      termsEl.value = settings[termKey] || '';
    }
  },

  onClientChange(clientId) {
    if (!clientId) {
      const preview = Utils.el('client-preview');
      if (preview) { preview.classList.add('hidden'); preview.innerHTML = ''; }
      return;
    }
    const client = Storage.getClientById(clientId);
    if (!client) return;
    const preview = Utils.el('client-preview');
    if (preview) {
      preview.classList.remove('hidden');
      preview.innerHTML = `
        <div class="p-4 rounded-lg bg-surface-2 text-sm space-y-1">
          <div class="font-semibold text-primary">${Utils.sanitize(client.name)}</div>
          ${client.company ? `<div class="text-muted">${Utils.sanitize(client.company)}</div>` : ''}
          <div class="text-muted">${Utils.sanitize(client.address || '')}</div>
          ${client.gstin ? `<div class="font-mono text-xs">GSTIN: ${Utils.sanitize(client.gstin)}</div>` : ''}
          ${client.email ? `<div>${Utils.sanitize(client.email)}</div>` : ''}
          ${client.phone ? `<div>${Utils.sanitize(client.phone)}</div>` : ''}
        </div>
      `;
    }
  },

  // ─── LINE ITEMS ──────────────────────────────────────────
  addEmptyRow(render = false) {
    this.lineItems.push({ id: Utils.Storage ? Utils.Storage.generateId('LI') : `LI-${Date.now()}`, name: '', description: '', qty: 1, rate: 0, taxRate: 18 });
    if (render) { this.renderLineItems(); this.recalculate(); }
  },

  addServiceFromPicker(serviceId) {
    if (!serviceId) return;
    const svc = Storage.getServiceById(serviceId);
    if (!svc) return;
    this.lineItems.push({ id: `LI-${Date.now()}-${Math.random().toString(36).substr(2,4)}`, name: svc.name, description: svc.description || '', qty: 1, rate: svc.price, taxRate: svc.taxRate });
    this.renderLineItems();
    this.recalculate();
    const picker = Utils.el('service-picker');
    if (picker) picker.value = '';
  },

  deleteRow(idx) {
    this.lineItems.splice(idx, 1);
    if (this.lineItems.length === 0) this.addEmptyRow();
    this.renderLineItems();
    this.recalculate();
  },

  duplicateRow(idx) {
    const row = { ...this.lineItems[idx], id: `LI-${Date.now()}` };
    this.lineItems.splice(idx + 1, 0, row);
    this.renderLineItems();
    this.recalculate();
  },

  moveRow(idx, dir) {
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= this.lineItems.length) return;
    [this.lineItems[idx], this.lineItems[newIdx]] = [this.lineItems[newIdx], this.lineItems[idx]];
    this.renderLineItems();
    this.recalculate();
  },

  updateRow(idx, field, value) {
    if (!this.lineItems[idx]) return;
    this.lineItems[idx][field] = field === 'qty' || field === 'rate' || field === 'taxRate' ? parseFloat(value) || 0 : value;
    this.recalculate();
    // Update only the amount cell
    const amountEl = document.querySelector(`[data-row="${idx}"][data-field="amount"]`);
    if (amountEl) {
      const item = this.lineItems[idx];
      amountEl.textContent = Utils.formatCurrency(item.qty * item.rate);
    }
  },

  renderLineItems() {
    const tbody = Utils.el('line-items-body');
    if (!tbody) return;
    tbody.innerHTML = this.lineItems.map((item, idx) => `
      <tr id="row-${idx}">
        <td class="text-muted text-sm">${idx + 1}</td>
        <td>
          <input type="text" class="form-input text-sm mb-1" placeholder="Service name" value="${Utils.sanitize(item.name)}" onchange="Documents.updateRow(${idx},'name',this.value)" oninput="Documents.updateRow(${idx},'name',this.value)">
          <input type="text" class="form-input text-xs text-muted" placeholder="Description (optional)" value="${Utils.sanitize(item.description)}" onchange="Documents.updateRow(${idx},'description',this.value)" oninput="Documents.updateRow(${idx},'description',this.value)">
        </td>
        <td><input type="number" class="form-input text-sm" min="0.01" step="0.01" value="${item.qty}" onchange="Documents.updateRow(${idx},'qty',this.value);Documents.recalculate()" oninput="Documents.updateRow(${idx},'qty',this.value);Documents.recalculate()"></td>
        <td><input type="number" class="form-input text-sm" min="0" step="0.01" value="${item.rate}" onchange="Documents.updateRow(${idx},'rate',this.value);Documents.recalculate()" oninput="Documents.updateRow(${idx},'rate',this.value);Documents.recalculate()"></td>
        <td>
          <select class="form-input form-select text-sm" onchange="Documents.updateRow(${idx},'taxRate',this.value);Documents.recalculate()">
            <option value="0" ${item.taxRate === 0 ? 'selected' : ''}>0%</option>
            <option value="5" ${item.taxRate === 5 ? 'selected' : ''}>5%</option>
            <option value="12" ${item.taxRate === 12 ? 'selected' : ''}>12%</option>
            <option value="18" ${item.taxRate === 18 ? 'selected' : ''}>18%</option>
            <option value="28" ${item.taxRate === 28 ? 'selected' : ''}>28%</option>
          </select>
        </td>
        <td class="font-mono text-sm" data-row="${idx}" data-field="amount">${Utils.formatCurrency(item.qty * item.rate)}</td>
        <td>
          <div class="flex gap-1">
            <button onclick="Documents.duplicateRow(${idx})" class="icon-btn text-xs" title="Duplicate">⧉</button>
            <button onclick="Documents.deleteRow(${idx})" class="icon-btn text-red-500 text-xs" title="Delete">✕</button>
          </div>
        </td>
      </tr>
    `).join('');
  },

  setGSTMode(mode) {
    this.gstMode = mode;
    const intraBtn = Utils.el('gst-intra');
    const interBtn = Utils.el('gst-inter');
    if (intraBtn) intraBtn.className = `btn ${mode === 'intra' ? 'btn-primary' : 'btn-outline'} flex-1 text-sm`;
    if (interBtn) interBtn.className = `btn ${mode === 'inter' ? 'btn-primary' : 'btn-outline'} flex-1 text-sm`;
    this.recalculate();
  },

  recalculate() {
    let subtotal = 0;
    let totalTax = 0;
    const taxGroups = {}; // {rate: {base, tax}}

    this.lineItems.forEach(item => {
      const base = (item.qty || 0) * (item.rate || 0);
      const tax = base * ((item.taxRate || 0) / 100);
      subtotal += base;
      totalTax += tax;
      if (!taxGroups[item.taxRate]) taxGroups[item.taxRate] = { base: 0, tax: 0 };
      taxGroups[item.taxRate].base += base;
      taxGroups[item.taxRate].tax += tax;
    });

    const beforeRound = subtotal + totalTax;
    const roundOff = Math.round(beforeRound) - beforeRound;
    const grandTotal = beforeRound + roundOff;

    // Update UI
    const set = (id, val) => { const el = Utils.el(id); if (el) el.textContent = val; };
    set('sum-subtotal', Utils.formatCurrency(subtotal));
    set('sum-roundoff', (roundOff >= 0 ? '+' : '') + Utils.formatCurrency(roundOff));
    set('sum-grand', Utils.formatCurrency(grandTotal));
    set('sum-words', Utils.numberToWords(grandTotal));

    const gstLines = Utils.el('gst-lines');
    if (gstLines) {
      let html = '';
      Object.entries(taxGroups).forEach(([rate, g]) => {
        if (parseFloat(rate) === 0) return;
        if (this.gstMode === 'intra') {
          html += `<div class="flex justify-between py-0.5 text-muted"><span>CGST @ ${parseFloat(rate)/2}%</span><span class="font-mono">${Utils.formatCurrency(g.tax/2)}</span></div>`;
          html += `<div class="flex justify-between py-0.5 text-muted"><span>SGST @ ${parseFloat(rate)/2}%</span><span class="font-mono">${Utils.formatCurrency(g.tax/2)}</span></div>`;
        } else {
          html += `<div class="flex justify-between py-0.5 text-muted"><span>IGST @ ${rate}%</span><span class="font-mono">${Utils.formatCurrency(g.tax)}</span></div>`;
        }
      });
      gstLines.innerHTML = html;
    }

    // Store calculated totals for saving
    this._totals = { subtotal, taxAmount: totalTax, roundOff, grandTotal, taxGroups };
  },

  // ─── SAVE DOCUMENT ───────────────────────────────────────
  saveDocument() {
    const clientId = Utils.el('doc-client')?.value;
    if (!clientId) { Utils.showToast('Please select a client.', 'error'); return; }
    const hasItems = this.lineItems.some(i => i.name.trim());
    if (!hasItems) { Utils.showToast('Please add at least one service.', 'error'); return; }

    const client = Storage.getClientById(clientId);
    const docType = Utils.el('doc-type')?.value || 'quotation';

    const doc = {
      id: this.editingId || null,
      type: docType,
      clientId,
      clientName: client?.name || '',
      clientCompany: client?.company || '',
      date: Utils.el('doc-date')?.value || Utils.todayISO(),
      dueDate: Utils.el('doc-due')?.value || '',
      reference: Utils.el('doc-ref')?.value || '',
      remarks: Utils.el('doc-remarks')?.value || '',
      terms: Utils.el('doc-terms')?.value || '',
      internalNotes: Utils.el('doc-internal')?.value || '',
      lineItems: this.lineItems.filter(i => i.name.trim()),
      totals: this._totals || {},
      gstMode: this.gstMode,
      status: Utils.el('doc-status')?.value || 'draft',
    };

    const saved = Storage.saveDocument(doc);
    this.editingId = saved.id;

    // Sync to Google Sheets
    GoogleSheets.sync(saved);

    Utils.showToast(`${Utils.docTypeName(docType)} saved successfully!`, 'success');
    this.render();

    // Show preview option
    setTimeout(() => {
      if (confirm('Document saved! Would you like to preview it now?')) {
        this.preview(saved.id);
      } else {
        App.navigate('documents');
      }
    }, 500);
  },

  saveDraft() {
    const clientId = Utils.el('doc-client')?.value || '';
    Storage.saveDraft('builder', {
      lineItems: this.lineItems,
      gstMode: this.gstMode,
      clientId,
      type: Utils.el('doc-type')?.value,
      date: Utils.el('doc-date')?.value,
    });
    Utils.showToast('Draft saved.', 'info');
  },

  // ─── CONVERSION ──────────────────────────────────────────
  convert(id) {
    const doc = Storage.getDocumentById(id);
    if (!doc) return;
    const nextType = doc.type === 'quotation' ? 'proforma' : 'invoice';
    const nextLabel = Utils.docTypeName(nextType);
    Utils.showModal(
      `Convert to ${nextLabel}`,
      `<p>Convert <strong>${doc.docNumber}</strong> to a <strong>${nextLabel}</strong>? A new document will be created with the same client and services.</p>`,
      () => {
        const newDoc = { ...doc, id: null, docNumber: null, type: nextType, status: 'draft', createdAt: null, sourceDocId: doc.id, sourceDocNumber: doc.docNumber };
        const saved = Storage.saveDocument(newDoc);
        // Mark original as converted
        doc.status = 'converted';
        doc.convertedTo = saved.id;
        Storage.saveDocument(doc);
        Utils.showToast(`Converted to ${nextLabel}: ${saved.docNumber}`, 'success');
        this.render();
      },
      `Convert to ${nextLabel}`, 'btn-primary'
    );
  },

  // ─── PREVIEW ─────────────────────────────────────────────
  preview(id) {
    const doc = Storage.getDocumentById(id);
    if (!doc) { Utils.showToast('Document not found.', 'error'); return; }
    const html = Templates.generateDocumentHTML(doc);
    const previewContainer = Utils.el('preview-view');
    if (!previewContainer) return;
    App.navigate('preview');
    previewContainer.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Preview: ${doc.docNumber}</h1>
          <p class="page-subtitle">${Utils.docTypeName(doc.type)} · ${Utils.formatDate(doc.date)}</p>
        </div>
        <div class="flex gap-2">
          <button onclick="App.navigate('documents')" class="btn btn-secondary">← Back</button>
          <button onclick="Documents.openBuilder('${doc.id}')" class="btn btn-outline">Edit</button>
          <button onclick="PDFExport.download('${doc.id}')" class="btn btn-primary">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
            Download PDF
          </button>
          <button onclick="window.print()" class="btn btn-outline">🖨 Print</button>
        </div>
      </div>
      <div id="document-preview-area" class="mt-6 bg-white shadow-2xl rounded-2xl overflow-hidden mx-auto" style="max-width:820px">
        ${html}
      </div>
    `;
  },

  confirmDelete(id, docNumber) {
    Utils.showModal(
      'Delete Document',
      `<p>Permanently delete <strong>${docNumber}</strong>? This cannot be undone.</p>`,
      () => { Storage.deleteDocument(id); this.render(); Utils.showToast('Document deleted.', 'info'); },
      'Delete', 'btn-danger'
    );
  },
};

window.Documents = Documents;
