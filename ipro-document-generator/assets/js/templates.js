/**
 * I-Pro Solutions - Document Templates Module
 * Generates professional letterhead HTML for documents
 */

const Templates = {
  generateDocumentHTML(doc) {
    const settings = Storage.getSettings();
    const client = Storage.getClientById(doc.clientId) || {};
    const logo = Storage.getLogo();
    const totals = doc.totals || {};
    const gstMode = doc.gstMode || 'intra';

    const docTypeLabels = { quotation: 'QUOTATION', proforma: 'PROFORMA INVOICE', invoice: 'TAX INVOICE' };
    const docLabel = docTypeLabels[doc.type] || 'DOCUMENT';

    const primaryColor = settings.primaryColor || '#0F2D52';
    const accentColor = settings.accentColor || '#F97316';

    return `
    <div class="document-page" style="font-family: 'Inter', sans-serif; color: #111827; background: #fff; padding: 0;">

      <!-- HEADER -->
      <div style="background: ${primaryColor}; padding: 28px 40px; display: flex; justify-content: space-between; align-items: flex-start;">
        <div style="display:flex; align-items:center; gap:16px;">
          ${logo
            ? `<img src="${logo}" alt="I-Pro Solutions Logo" style="height:70px; width:auto; object-fit:contain;">`
            : `<div style="background:rgba(255,255,255,0.15); border-radius:12px; padding:12px 20px; font-size:28px; font-weight:800; color:#fff; letter-spacing:-0.5px;">i<span style="color:${accentColor}">P</span></div>`
          }
          <div>
            <div style="font-size:22px; font-weight:800; color:#fff; letter-spacing:-0.5px;">${settings.companyName}</div>
            <div style="font-size:11px; color:rgba(255,255,255,0.7); margin-top:2px; letter-spacing:0.5px; text-transform:uppercase;">${settings.tagline}</div>
          </div>
        </div>
        <div style="text-align:right; color:rgba(255,255,255,0.85); font-size:11px; line-height:1.7;">
          <div style="font-size:16px; font-weight:700; color:#fff; letter-spacing:2px; margin-bottom:8px;">${docLabel}</div>
          <div>${settings.address}</div>
          <div>${settings.email} | ${settings.phone}</div>
          ${settings.website ? `<div>${settings.website}</div>` : ''}
          ${settings.gstin ? `<div style="margin-top:4px; font-weight:600; color:#fff;">GSTIN: ${settings.gstin}</div>` : ''}
        </div>
      </div>

      <!-- DOCUMENT META STRIP -->
      <div style="background: ${accentColor}; padding: 12px 40px; display: flex; gap: 40px;">
        <div>
          <div style="font-size:9px; text-transform:uppercase; letter-spacing:1px; color:rgba(0,0,0,0.5); font-weight:600;">Document No.</div>
          <div style="font-size:15px; font-weight:800; color:#fff; letter-spacing:0.5px;">${doc.docNumber}</div>
        </div>
        <div>
          <div style="font-size:9px; text-transform:uppercase; letter-spacing:1px; color:rgba(0,0,0,0.5); font-weight:600;">Date</div>
          <div style="font-size:13px; font-weight:700; color:#fff;">${Utils.formatDate(doc.date)}</div>
        </div>
        ${doc.dueDate ? `<div>
          <div style="font-size:9px; text-transform:uppercase; letter-spacing:1px; color:rgba(0,0,0,0.5); font-weight:600;">${doc.type === 'quotation' ? 'Valid Until' : 'Due Date'}</div>
          <div style="font-size:13px; font-weight:700; color:#fff;">${Utils.formatDate(doc.dueDate)}</div>
        </div>` : ''}
        ${doc.reference ? `<div>
          <div style="font-size:9px; text-transform:uppercase; letter-spacing:1px; color:rgba(0,0,0,0.5); font-weight:600;">Reference</div>
          <div style="font-size:13px; font-weight:700; color:#fff;">${doc.reference}</div>
        </div>` : ''}
      </div>

      <!-- BODY -->
      <div style="padding: 32px 40px;">

        <!-- TO / FROM -->
        <div style="display: flex; gap: 40px; margin-bottom: 28px;">
          <div style="flex: 1; padding: 20px; background: #F8FAFC; border-radius: 10px; border-left: 4px solid ${primaryColor};">
            <div style="font-size:9px; text-transform:uppercase; letter-spacing:1.5px; color:#6B7280; font-weight:700; margin-bottom:10px;">Bill To</div>
            <div style="font-size:15px; font-weight:700; color:${primaryColor};">${client.name || '—'}</div>
            ${client.company ? `<div style="font-size:13px; color:#374151; margin-top:2px;">${client.company}</div>` : ''}
            ${client.address ? `<div style="font-size:12px; color:#6B7280; margin-top:6px; line-height:1.5;">${client.address}</div>` : ''}
            ${client.gstin ? `<div style="font-size:11px; font-weight:600; color:#374151; margin-top:6px; font-family:monospace;">GSTIN: ${client.gstin}</div>` : ''}
            ${client.email ? `<div style="font-size:11px; color:#6B7280; margin-top:4px;">${client.email}</div>` : ''}
            ${client.phone ? `<div style="font-size:11px; color:#6B7280;">${client.phone}</div>` : ''}
          </div>
          ${doc.remarks ? `<div style="flex: 1; padding: 20px; background: #F8FAFC; border-radius: 10px; border-left: 4px solid ${accentColor};">
            <div style="font-size:9px; text-transform:uppercase; letter-spacing:1.5px; color:#6B7280; font-weight:700; margin-bottom:10px;">Subject / Remarks</div>
            <div style="font-size:13px; color:#374151; line-height:1.6;">${doc.remarks}</div>
          </div>` : ''}
        </div>

        <!-- SERVICE TABLE -->
        <table style="width:100%; border-collapse:collapse; margin-bottom:24px; font-size:12px;">
          <thead>
            <tr style="background:${primaryColor};">
              <th style="padding:10px 12px; text-align:left; color:#fff; font-weight:700; font-size:10px; text-transform:uppercase; letter-spacing:0.8px; border-radius:0;">#</th>
              <th style="padding:10px 12px; text-align:left; color:#fff; font-weight:700; font-size:10px; text-transform:uppercase; letter-spacing:0.8px;">Service / Description</th>
              <th style="padding:10px 12px; text-align:center; color:#fff; font-weight:700; font-size:10px; text-transform:uppercase; letter-spacing:0.8px;">Qty</th>
              <th style="padding:10px 12px; text-align:right; color:#fff; font-weight:700; font-size:10px; text-transform:uppercase; letter-spacing:0.8px;">Rate</th>
              <th style="padding:10px 12px; text-align:right; color:#fff; font-weight:700; font-size:10px; text-transform:uppercase; letter-spacing:0.8px;">Amount</th>
              <th style="padding:10px 12px; text-align:center; color:#fff; font-weight:700; font-size:10px; text-transform:uppercase; letter-spacing:0.8px;">GST%</th>
              <th style="padding:10px 12px; text-align:right; color:#fff; font-weight:700; font-size:10px; text-transform:uppercase; letter-spacing:0.8px;">Tax Amt</th>
              <th style="padding:10px 12px; text-align:right; color:#fff; font-weight:700; font-size:10px; text-transform:uppercase; letter-spacing:0.8px;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${(doc.lineItems || []).map((item, i) => {
              const base = (item.qty || 0) * (item.rate || 0);
              const taxAmt = base * (item.taxRate || 0) / 100;
              const rowBg = i % 2 === 0 ? '#fff' : '#F8FAFC';
              return `
              <tr style="background:${rowBg}; border-bottom: 1px solid #E5E7EB;">
                <td style="padding:10px 12px; color:#6B7280; font-weight:600;">${i + 1}</td>
                <td style="padding:10px 12px;">
                  <div style="font-weight:600; color:#111827;">${item.name || ''}</div>
                  ${item.description ? `<div style="font-size:11px; color:#6B7280; margin-top:2px; line-height:1.4;">${item.description}</div>` : ''}
                </td>
                <td style="padding:10px 12px; text-align:center; color:#374151;">${item.qty}</td>
                <td style="padding:10px 12px; text-align:right; font-family:monospace; color:#374151;">${Utils.formatCurrency(item.rate)}</td>
                <td style="padding:10px 12px; text-align:right; font-family:monospace; color:#374151;">${Utils.formatCurrency(base)}</td>
                <td style="padding:10px 12px; text-align:center; color:#374151;">${item.taxRate}%</td>
                <td style="padding:10px 12px; text-align:right; font-family:monospace; color:#374151;">${Utils.formatCurrency(taxAmt)}</td>
                <td style="padding:10px 12px; text-align:right; font-family:monospace; font-weight:700; color:${primaryColor};">${Utils.formatCurrency(base + taxAmt)}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>

        <!-- TOTALS + BANK DETAILS -->
        <div style="display:flex; gap:32px; margin-bottom:28px;">
          <!-- Bank Details -->
          <div style="flex:1;">
            ${doc.type === 'invoice' ? `
            <div style="background:#F8FAFC; border-radius:10px; padding:16px; font-size:11px; color:#374151; line-height:1.8; border: 1px solid #E5E7EB;">
              <div style="font-weight:700; color:${primaryColor}; font-size:12px; margin-bottom:8px; text-transform:uppercase; letter-spacing:0.8px;">Bank Details</div>
              <div><span style="color:#6B7280;">Bank Name:</span> ${settings.bankName}</div>
              <div><span style="color:#6B7280;">Account Name:</span> ${settings.bankAccountName}</div>
              <div><span style="color:#6B7280;">Account No.:</span> <strong style="font-family:monospace;">${settings.bankAccount}</strong></div>
              <div><span style="color:#6B7280;">IFSC Code:</span> <strong style="font-family:monospace;">${settings.bankIfsc}</strong></div>
              <div><span style="color:#6B7280;">Branch:</span> ${settings.bankBranch}</div>
            </div>
            ` : ''}
          </div>

          <!-- Totals -->
          <div style="width:280px;">
            <table style="width:100%; font-size:12px; border-collapse:collapse;">
              <tr><td style="padding:6px 12px; color:#6B7280;">Subtotal</td><td style="padding:6px 12px; text-align:right; font-family:monospace;">${Utils.formatCurrency(totals.subtotal || 0)}</td></tr>
              ${this.renderTaxLines(totals, gstMode)}
              <tr><td style="padding:6px 12px; color:#6B7280;">Round Off</td><td style="padding:6px 12px; text-align:right; font-family:monospace;">${Utils.formatCurrency(totals.roundOff || 0)}</td></tr>
              <tr style="background:${primaryColor}; border-radius:8px;">
                <td style="padding:10px 12px; font-weight:800; font-size:14px; color:#fff;">Grand Total</td>
                <td style="padding:10px 12px; text-align:right; font-family:monospace; font-weight:800; font-size:16px; color:#fff;">${Utils.formatCurrency(totals.grandTotal || 0)}</td>
              </tr>
            </table>
          </div>
        </div>

        <!-- AMOUNT IN WORDS -->
        <div style="background: linear-gradient(135deg, ${primaryColor}15 0%, ${accentColor}15 100%); border: 1px solid ${primaryColor}30; border-radius:10px; padding:14px 20px; margin-bottom:24px;">
          <span style="font-size:10px; text-transform:uppercase; letter-spacing:1.5px; color:#6B7280; font-weight:700;">Amount in Words: </span>
          <span style="font-size:13px; font-weight:600; color:${primaryColor};">${Utils.numberToWords(totals.grandTotal || 0)}</span>
        </div>

        <!-- TERMS -->
        ${doc.terms ? `
        <div style="margin-bottom:24px;">
          <div style="font-size:10px; text-transform:uppercase; letter-spacing:1.5px; color:#6B7280; font-weight:700; margin-bottom:8px;">Terms & Conditions</div>
          <div style="font-size:11px; color:#6B7280; line-height:1.7;">${doc.terms}</div>
        </div>` : ''}

        <!-- SIGNATURE -->
        <div style="display:flex; justify-content:flex-end; margin-top:20px;">
          <div style="text-align:center; width:200px;">
            <div style="border-top:2px solid ${primaryColor}; padding-top:10px; margin-top:60px;">
              <div style="font-size:12px; font-weight:700; color:${primaryColor};">${settings.companyName}</div>
              <div style="font-size:11px; color:#6B7280; margin-top:2px;">Authorised Signatory</div>
              <div style="font-size:11px; color:#374151; font-weight:600; margin-top:2px;">${settings.signatory || ''}</div>
              <div style="font-size:10px; color:#6B7280;">${settings.designation || ''}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- FOOTER -->
      <div style="background:${primaryColor}; padding:14px 40px; display:flex; justify-content:space-between; align-items:center; margin-top:auto;">
        <div style="font-size:10px; color:rgba(255,255,255,0.7);">${settings.footerText || ''}</div>
        <div style="font-size:10px; color:rgba(255,255,255,0.5);">${doc.docNumber} | Page 1</div>
      </div>
    </div>
    `;
  },

  renderTaxLines(totals, gstMode) {
    if (!totals.taxGroups) return `<tr><td style="padding:6px 12px; color:#6B7280;">Tax</td><td style="padding:6px 12px; text-align:right; font-family:monospace;">${Utils.formatCurrency(totals.taxAmount || 0)}</td></tr>`;
    let html = '';
    Object.entries(totals.taxGroups).forEach(([rate, g]) => {
      if (parseFloat(rate) === 0) return;
      if (gstMode === 'intra') {
        html += `<tr><td style="padding:6px 12px; color:#6B7280;">CGST @ ${parseFloat(rate)/2}%</td><td style="padding:6px 12px; text-align:right; font-family:monospace;">${Utils.formatCurrency(g.tax/2)}</td></tr>`;
        html += `<tr><td style="padding:6px 12px; color:#6B7280;">SGST @ ${parseFloat(rate)/2}%</td><td style="padding:6px 12px; text-align:right; font-family:monospace;">${Utils.formatCurrency(g.tax/2)}</td></tr>`;
      } else {
        html += `<tr><td style="padding:6px 12px; color:#6B7280;">IGST @ ${rate}%</td><td style="padding:6px 12px; text-align:right; font-family:monospace;">${Utils.formatCurrency(g.tax)}</td></tr>`;
      }
    });
    return html;
  },
};

window.Templates = Templates;
