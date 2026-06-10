/**
 * I-Pro Solutions - Google Sheets Integration Module
 * Handles optional webhook sync to Google Sheets
 */

const GoogleSheets = {
  async sync(doc) {
    const settings = Storage.getSettings();
    if (!settings.webhookEnabled || !settings.webhookUrl) return;

    const client = Storage.getClientById(doc.clientId);
    const payload = {
      docNumber: doc.docNumber,
      docType: Utils.docTypeName(doc.type),
      clientName: client?.name || '',
      clientCompany: client?.company || '',
      date: doc.date,
      dueDate: doc.dueDate || '',
      subtotal: doc.totals?.subtotal || 0,
      taxAmount: doc.totals?.taxAmount || 0,
      grandTotal: doc.totals?.grandTotal || 0,
      status: doc.status,
      timestamp: new Date().toISOString(),
      remarks: doc.remarks || '',
    };

    try {
      const resp = await fetch(settings.webhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      Storage.logActivity(`Synced ${doc.docNumber} to Google Sheets`);
      Utils.showToast('Synced to Google Sheets ✓', 'success');
    } catch (e) {
      console.warn('Webhook sync failed:', e);
      Utils.showToast('Google Sheets sync failed. Document saved locally.', 'warning');
    }
  },

  async testWebhook() {
    const settings = Storage.getSettings();
    if (!settings.webhookUrl) {
      Utils.showToast('Please enter a webhook URL first.', 'error');
      return;
    }
    const testPayload = {
      docNumber: 'TEST-001',
      docType: 'Test Connection',
      clientName: 'I-Pro Solutions Test',
      date: Utils.todayISO(),
      grandTotal: 0,
      status: 'test',
      timestamp: new Date().toISOString(),
    };
    try {
      await fetch(settings.webhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testPayload),
      });
      Utils.showToast('Test ping sent! Check your Google Sheet.', 'success');
    } catch (e) {
      Utils.showToast('Webhook test failed. Check the URL.', 'error');
    }
  },
};

window.GoogleSheets = GoogleSheets;
