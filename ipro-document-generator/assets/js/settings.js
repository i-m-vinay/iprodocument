/**
 * I-Pro Solutions - Settings Module
 * Brand settings, logo upload, and configuration
 */

const Settings = {
  render() {
    const settings = Storage.getSettings();
    const logo = Storage.getLogo();
    const container = Utils.el('settings-view');
    if (!container) return;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Settings</h1>
          <p class="page-subtitle">Configure brand, company info, and integrations</p>
        </div>
        <button onclick="Settings.save()" class="btn btn-primary">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"/></svg>
          Save Settings
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <!-- LOGO UPLOAD -->
        <div class="card lg:col-span-2">
          <h2 class="card-title mb-4">Company Logo</h2>
          <div class="flex items-center gap-6">
            <div id="logo-preview" class="w-32 h-20 rounded-xl bg-surface-2 flex items-center justify-center overflow-hidden border-2 border-dashed border-gray-300">
              ${logo ? `<img src="${logo}" alt="Logo" class="max-w-full max-h-full object-contain p-2">` : `<span class="text-muted text-sm text-center px-2">No logo</span>`}
            </div>
            <div>
              <label class="btn btn-outline cursor-pointer">
                Upload Logo (PNG/JPG/SVG)
                <input type="file" id="logo-upload" accept="image/png,image/jpeg,image/svg+xml" class="hidden" onchange="Settings.uploadLogo(this)">
              </label>
              ${logo ? `<button onclick="Settings.removeLogo()" class="btn btn-danger ml-2 mt-2">Remove Logo</button>` : ''}
              <p class="text-xs text-muted mt-2">Recommended: 400×120px, transparent background. Stored locally.</p>
            </div>
          </div>
        </div>

        <!-- COMPANY INFO -->
        <div class="card">
          <h2 class="card-title mb-4">Company Information</h2>
          <div class="space-y-4">
            <div class="form-group">
              <label class="form-label">Company Name</label>
              <input type="text" id="s-company" class="form-input" value="${settings.companyName}">
            </div>
            <div class="form-group">
              <label class="form-label">Tagline</label>
              <input type="text" id="s-tagline" class="form-input" value="${settings.tagline}">
            </div>
            <div class="form-group">
              <label class="form-label">Address</label>
              <textarea id="s-address" class="form-input form-textarea" rows="3">${settings.address}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Email</label>
              <input type="email" id="s-email" class="form-input" value="${settings.email}">
            </div>
            <div class="form-group">
              <label class="form-label">Primary Phone</label>
              <input type="text" id="s-phone" class="form-input" value="${settings.phone}">
            </div>
            <div class="form-group">
              <label class="form-label">Alternate Phone</label>
              <input type="text" id="s-altphone" class="form-input" value="${settings.altPhone}">
            </div>
            <div class="form-group">
              <label class="form-label">Website</label>
              <input type="text" id="s-website" class="form-input" value="${settings.website}">
            </div>
            <div class="form-group">
              <label class="form-label">GSTIN</label>
              <input type="text" id="s-gstin" class="form-input font-mono" value="${settings.gstin}" maxlength="15">
            </div>
            <div class="form-group">
              <label class="form-label">PAN</label>
              <input type="text" id="s-pan" class="form-input font-mono" value="${settings.pan}" maxlength="10">
            </div>
          </div>
        </div>

        <!-- BRAND COLORS + SIGNATORY -->
        <div class="space-y-6">
          <div class="card">
            <h2 class="card-title mb-4">Brand Colors</h2>
            <div class="space-y-4">
              <div class="form-group">
                <label class="form-label">Primary Color</label>
                <div class="flex gap-2 items-center">
                  <input type="color" id="s-primary-color" class="w-12 h-10 rounded-lg cursor-pointer border" value="${settings.primaryColor}">
                  <input type="text" id="s-primary-color-hex" class="form-input font-mono" value="${settings.primaryColor}" oninput="document.getElementById('s-primary-color').value=this.value">
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Accent Color</label>
                <div class="flex gap-2 items-center">
                  <input type="color" id="s-accent-color" class="w-12 h-10 rounded-lg cursor-pointer border" value="${settings.accentColor}">
                  <input type="text" id="s-accent-color-hex" class="form-input font-mono" value="${settings.accentColor}" oninput="document.getElementById('s-accent-color').value=this.value">
                </div>
              </div>
            </div>
          </div>

          <div class="card">
            <h2 class="card-title mb-4">Signatory</h2>
            <div class="space-y-4">
              <div class="form-group">
                <label class="form-label">Authorised Signatory Name</label>
                <input type="text" id="s-signatory" class="form-input" value="${settings.signatory}">
              </div>
              <div class="form-group">
                <label class="form-label">Designation</label>
                <input type="text" id="s-designation" class="form-input" value="${settings.designation}">
              </div>
            </div>
          </div>

          <div class="card">
            <h2 class="card-title mb-4">Footer Text</h2>
            <div class="form-group">
              <label class="form-label">Document Footer</label>
              <textarea id="s-footer" class="form-input form-textarea" rows="2">${settings.footerText}</textarea>
            </div>
          </div>
        </div>

        <!-- BANK DETAILS -->
        <div class="card">
          <h2 class="card-title mb-4">Bank Details (shown on Invoices)</h2>
          <div class="space-y-4">
            <div class="form-group">
              <label class="form-label">Bank Name</label>
              <input type="text" id="s-bank-name" class="form-input" value="${settings.bankName}">
            </div>
            <div class="form-group">
              <label class="form-label">Account Holder Name</label>
              <input type="text" id="s-bank-acc-name" class="form-input" value="${settings.bankAccountName}">
            </div>
            <div class="form-group">
              <label class="form-label">Account Number</label>
              <input type="text" id="s-bank-acc" class="form-input font-mono" value="${settings.bankAccount}">
            </div>
            <div class="form-group">
              <label class="form-label">IFSC Code</label>
              <input type="text" id="s-bank-ifsc" class="form-input font-mono" value="${settings.bankIfsc}">
            </div>
            <div class="form-group">
              <label class="form-label">Branch</label>
              <input type="text" id="s-bank-branch" class="form-input" value="${settings.bankBranch}">
            </div>
          </div>
        </div>

        <!-- DEFAULT TERMS -->
        <div class="card">
          <h2 class="card-title mb-4">Default Terms & Conditions</h2>
          <div class="space-y-4">
            <div class="form-group">
              <label class="form-label">Quotation Terms</label>
              <textarea id="s-terms-qt" class="form-input form-textarea" rows="3">${settings.termsQuotation}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Proforma Invoice Terms</label>
              <textarea id="s-terms-pi" class="form-input form-textarea" rows="3">${settings.termsProforma}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Tax Invoice Terms</label>
              <textarea id="s-terms-inv" class="form-input form-textarea" rows="3">${settings.termsInvoice}</textarea>
            </div>
          </div>
        </div>

        <!-- GOOGLE SHEETS -->
        <div class="card lg:col-span-2">
          <h2 class="card-title mb-4">Google Sheets Integration</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="form-group sm:col-span-2">
              <label class="form-label">Google Apps Script Webhook URL</label>
              <input type="url" id="s-webhook" class="form-input font-mono text-sm" value="${settings.webhookUrl}" placeholder="https://script.google.com/macros/s/…/exec">
            </div>
            <div class="form-group">
              <label class="flex items-center gap-3 cursor-pointer">
                <div class="relative">
                  <input type="checkbox" id="s-webhook-enabled" class="sr-only" ${settings.webhookEnabled ? 'checked' : ''} onchange="Settings.toggleWebhook(this.checked)">
                  <div id="toggle-track" class="w-11 h-6 rounded-full transition-colors ${settings.webhookEnabled ? 'bg-primary' : 'bg-gray-300'}"></div>
                  <div id="toggle-thumb" class="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${settings.webhookEnabled ? 'translate-x-5' : ''}"></div>
                </div>
                <span class="form-label mb-0">Enable Auto-Sync to Google Sheets</span>
              </label>
            </div>
            <div>
              <button onclick="GoogleSheets.testWebhook()" class="btn btn-outline">🔗 Test Webhook</button>
            </div>
          </div>

          <div class="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-sm text-blue-800 dark:text-blue-200 space-y-1">
            <p class="font-semibold">How to set up Google Sheets sync:</p>
            <ol class="list-decimal list-inside space-y-1 text-xs opacity-90">
              <li>Create a new Google Sheet with headers: Doc No, Type, Client, Date, Amount, Status, Timestamp</li>
              <li>Open Script Editor (Extensions → Apps Script)</li>
              <li>Paste the doPost(e) function that appends a row to the sheet</li>
              <li>Deploy as Web App → Execute as Me → Anyone can access</li>
              <li>Copy the deployment URL and paste it above</li>
            </ol>
          </div>
        </div>

        <!-- DATA MANAGEMENT -->
        <div class="card lg:col-span-2">
          <h2 class="card-title mb-4">Data Management</h2>
          <div class="flex flex-wrap gap-3">
            <button onclick="Settings.exportData()" class="btn btn-outline">📤 Export All Data (JSON)</button>
            <label class="btn btn-outline cursor-pointer">
              📥 Import Data (JSON)
              <input type="file" accept=".json" class="hidden" onchange="Settings.importData(this)">
            </label>
            <button onclick="Settings.resetCounters()" class="btn btn-outline text-amber-600">🔄 Reset Document Counters</button>
            <button onclick="Settings.clearAllData()" class="btn btn-danger">🗑 Clear All Data</button>
          </div>
        </div>

      </div>
    `;

    // Sync color inputs
    Utils.el('s-primary-color')?.addEventListener('input', (e) => {
      const hex = Utils.el('s-primary-color-hex');
      if (hex) hex.value = e.target.value;
    });
    Utils.el('s-accent-color')?.addEventListener('input', (e) => {
      const hex = Utils.el('s-accent-color-hex');
      if (hex) hex.value = e.target.value;
    });
  },

  uploadLogo(input) {
    const file = input.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      Utils.showToast('Logo file must be under 2MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      Storage.saveLogo(e.target.result);
      this.render();
      App.updateLogoInNav();
      Utils.showToast('Logo uploaded!', 'success');
    };
    reader.readAsDataURL(file);
  },

  removeLogo() {
    Storage.saveLogo(null);
    this.render();
    App.updateLogoInNav();
    Utils.showToast('Logo removed.', 'info');
  },

  toggleWebhook(enabled) {
    const track = Utils.el('toggle-track');
    const thumb = Utils.el('toggle-thumb');
    if (track) track.className = `w-11 h-6 rounded-full transition-colors ${enabled ? 'bg-primary' : 'bg-gray-300'}`;
    if (thumb) thumb.className = `absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${enabled ? 'translate-x-5' : ''}`;
  },

  save() {
    const g = (id) => Utils.el(id)?.value || '';
    const settings = {
      companyName: g('s-company'),
      tagline: g('s-tagline'),
      address: g('s-address'),
      email: g('s-email'),
      phone: g('s-phone'),
      altPhone: g('s-altphone'),
      website: g('s-website'),
      gstin: g('s-gstin').toUpperCase(),
      pan: g('s-pan').toUpperCase(),
      primaryColor: g('s-primary-color') || g('s-primary-color-hex'),
      accentColor: g('s-accent-color') || g('s-accent-color-hex'),
      bankName: g('s-bank-name'),
      bankAccountName: g('s-bank-acc-name'),
      bankAccount: g('s-bank-acc'),
      bankIfsc: g('s-bank-ifsc').toUpperCase(),
      bankBranch: g('s-bank-branch'),
      signatory: g('s-signatory'),
      designation: g('s-designation'),
      footerText: g('s-footer'),
      termsQuotation: g('s-terms-qt'),
      termsProforma: g('s-terms-pi'),
      termsInvoice: g('s-terms-inv'),
      webhookUrl: g('s-webhook'),
      webhookEnabled: Utils.el('s-webhook-enabled')?.checked || false,
    };
    Storage.saveSettings(settings);
    App.updateLogoInNav();
    Utils.showToast('Settings saved!', 'success');
  },

  exportData() {
    const data = Storage.exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ipro-backup-${Utils.todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    Utils.showToast('Data exported!', 'success');
  },

  importData(input) {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        Storage.importAll(data);
        Utils.showToast('Data imported successfully!', 'success');
        App.navigate('dashboard');
        Dashboard.render();
      } catch (err) {
        Utils.showToast('Invalid JSON file.', 'error');
      }
    };
    reader.readAsText(file);
  },

  resetCounters() {
    Utils.showModal('Reset Counters', '<p>This will reset all document numbering (QT, PI, INV) back to 001. Existing documents keep their numbers.</p>', () => {
      Storage.set('ipro_counters', { QT: 0, PI: 0, INV: 0 });
      Utils.showToast('Counters reset!', 'info');
    }, 'Reset', 'btn-danger');
  },

  clearAllData() {
    Utils.showModal('Clear All Data', '<p class="text-red-600 font-semibold">⚠ This will permanently delete ALL clients, services, documents, and settings. This cannot be undone!</p>', () => {
      ['ipro_clients','ipro_services','ipro_documents','ipro_settings','ipro_counters','ipro_activity','ipro_drafts','ipro_logo'].forEach(k => localStorage.removeItem(k));
      Utils.showToast('All data cleared.', 'warning');
      location.reload();
    }, 'Clear Everything', 'btn-danger');
  },
};

window.Settings = Settings;
