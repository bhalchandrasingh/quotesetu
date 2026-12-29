/**
 * QuoteSetu — GST Quotation, Tax Invoice, UPI QR & WhatsApp Follow-Up Studio
 * Client-side application logic with local persistence, safe DOM rendering,
 * Indian GST state-code logic, and Modern Web Guidance fallbacks.
 */
(() => {
  'use strict';

  const STORAGE_KEY_PROFILE = 'quotesetu_profile_v1';
  const STORAGE_KEY_DOCS = 'quotesetu_docs_v1';

  const INDIAN_STATES = [
    ['01', 'Jammu & Kashmir'], ['02', 'Himachal Pradesh'], ['03', 'Punjab'],
    ['04', 'Chandigarh'], ['05', 'Uttarakhand'], ['06', 'Haryana'],
    ['07', 'Delhi'], ['08', 'Rajasthan'], ['09', 'Uttar Pradesh'],
    ['10', 'Bihar'], ['11', 'Sikkim'], ['12', 'Arunachal Pradesh'],
    ['13', 'Nagaland'], ['14', 'Manipur'], ['15', 'Mizoram'],
    ['16', 'Tripura'], ['17', 'Meghalaya'], ['18', 'Assam'],
    ['19', 'West Bengal'], ['20', 'Jharkhand'], ['21', 'Odisha'],
    ['22', 'Chhattisgarh'], ['23', 'Madhya Pradesh'], ['24', 'Gujarat'],
    ['26', 'Dadra & Nagar Haveli and Daman & Diu'], ['27', 'Maharashtra'],
    ['29', 'Karnataka'], ['30', 'Goa'], ['31', 'Lakshadweep'],
    ['32', 'Kerala'], ['33', 'Tamil Nadu'], ['34', 'Puducherry'],
    ['35', 'Andaman & Nicobar Islands'], ['36', 'Telangana'],
    ['37', 'Andhra Pradesh'], ['38', 'Ladakh']
  ];

  const ACCENT_COLORS = [
    { name: 'Emerald Teal', value: '#0f766e' },
    { name: 'Slate Navy', value: '#1e3a5f' },
    { name: 'Forest Green', value: '#166534' },
    { name: 'Terracotta', value: '#9a3412' },
    { name: 'Charcoal', value: '#1f2937' },
    { name: 'Royal Blue', value: '#1d4ed8' }
  ];

  const UNITS = ['Nos', 'Project', 'Hrs', 'Days', 'Month', 'Sq.ft', 'Set', 'Lot'];
  const GST_RATES = [0, 5, 12, 18, 28];

  const DEFAULT_PROFILE = {
    name: 'Studio Kavach Digital',
    gstin: '27AABCK4521M1Z8',
    pan: 'AABCK4521M',
    state: '27',
    phone: '+91 98201 44520',
    email: 'billing@studiokavach.in',
    address: '402, Trade Centre, Lower Parel\nMumbai, Maharashtra 400013',
    upi: 'studiokavach@okhdfcbank',
    bank: 'HDFC Bank • Lower Parel Branch\nA/C: 50200048192044 | IFSC: HDFC0000142',
    accent: '#0f766e',
    logoDataUrl: '',
    hideWatermark: false
  };

  function todayISO(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function createStarterDocs() {
    return [
      {
        id: 'doc-sample-1',
        type: 'Quotation',
        number: 'QT-2026-014',
        status: 'Sent',
        issueDate: todayISO(-2),
        dueDate: todayISO(12),
        taxMode: 'gst',
        advancePct: 50,
        roundOff: true,
        template: 'modern',
        clientName: 'Verma Solar Solutions LLP',
        clientPhone: '+91 98112 77890',
        clientEmail: 'accounts@vermasolar.in',
        clientGstin: '27AAFCV3921B1Z2',
        clientState: '27',
        clientAddress: 'Plot 18, Baner Road, Pune\nMaharashtra 411045',
        notes: '1. 50% advance to kick off design & development.\n2. Balance 50% due prior to live deployment.\n3. Quotation valid for 14 days from issue date.',
        items: [
          {
            id: 'it-1',
            name: 'High-Converting Landing Page & Quote Calculator',
            details: 'Responsive design, rooftop kW estimator, WhatsApp lead capture',
            hsn: '998314',
            qty: 1,
            unit: 'Project',
            rate: 45000,
            discountPct: 0,
            gstRate: 18
          },
          {
            id: 'it-2',
            name: 'Meta Ads Setup & Creative Pack (5 Statics + 2 Reels)',
            details: 'Pixel setup, campaign structure & local targeting',
            hsn: '998361',
            qty: 1,
            unit: 'Lot',
            rate: 20000,
            discountPct: 10,
            gstRate: 18
          }
        ]
      },
      {
        id: 'doc-sample-2',
        type: 'Tax Invoice',
        number: 'INV-2026-089',
        status: 'Paid',
        issueDate: todayISO(-18),
        dueDate: todayISO(-4),
        taxMode: 'gst',
        advancePct: 0,
        roundOff: true,
        template: 'modern',
        clientName: 'Nandini Wellness Clinic',
        clientPhone: '+91 99004 33128',
        clientEmail: 'finance@nandiniwellness.in',
        clientGstin: '29AABCN8842Q1Z9',
        clientState: '29',
        clientAddress: '12th Main, Indiranagar\nBengaluru, Karnataka 560038',
        notes: 'Thank you for your business. Paid via UPI/NEFT.',
        items: [
          {
            id: 'it-3',
            name: 'Appointment Booking Web App & GMB Optimization',
            details: 'Patient slot calendar, SMS/WhatsApp reminders',
            hsn: '998314',
            qty: 1,
            unit: 'Project',
            rate: 65000,
            discountPct: 0,
            gstRate: 18
          }
        ]
      },
      {
        id: 'doc-sample-3',
        type: 'Tax Invoice',
        number: 'INV-2026-092',
        status: 'Overdue',
        issueDate: todayISO(-24),
        dueDate: todayISO(-6),
        taxMode: 'gst',
        advancePct: 50,
        roundOff: true,
        template: 'classic',
        clientName: 'KalaCraft Interiors',
        clientPhone: '+91 97250 11209',
        clientEmail: 'studio@kalacraft.in',
        clientGstin: '24AADCK2219E1Z1',
        clientState: '24',
        clientAddress: 'CG Road, Navrangpura\nAhmedabad, Gujarat 380009',
        notes: 'Balance 50% due against milestone handover.',
        items: [
          {
            id: 'it-4',
            name: 'Portfolio Website & 3D Project Gallery',
            details: 'CMS-backed showcase with inquiry pipeline',
            hsn: '998314',
            qty: 1,
            unit: 'Project',
            rate: 52000,
            discountPct: 0,
            gstRate: 18
          }
        ]
      }
    ];
  }

  // ---- Safe Storage & Utilities ----
  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      showToast('Storage full — remove large logo or export backup JSON.');
      return false;
    }
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function csvSafe(value) {
    const str = String(value ?? '');
    const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${neutralized.replaceAll('"', '""')}"`;
  }

  function formatINR(amount, includeDecimals = false) {
    const num = Number(amount) || 0;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: includeDecimals ? 2 : (Math.abs(num % 1) > 0.001 ? 2 : 0),
      maximumFractionDigits: 2
    }).format(num);
  }

  function formatDateDisplay(iso) {
    if (!iso) return '—';
    const [y, m, d] = iso.split('-').map(Number);
    if (!y || !m || !d) return iso;
    return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  }

  function stateLabel(code) {
    const match = INDIAN_STATES.find((s) => s[0] === code);
    return match ? `${match[1]} (${match[0]})` : '—';
  }

  function stateName(code) {
    const match = INDIAN_STATES.find((s) => s[0] === code);
    return match ? match[1] : '';
  }

  function amountToIndianWords(amount) {
    const num = Math.max(0, Number(amount) || 0);
    const rupees = Math.floor(num);
    const paise = Math.round((num - rupees) * 100);
    const ones = [
      '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
      'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
      'Seventeen', 'Eighteen', 'Nineteen'
    ];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    function twoDigits(n) {
      if (n < 20) return ones[n];
      return `${tens[Math.floor(n / 10)]}${n % 10 ? ' ' + ones[n % 10] : ''}`;
    }

    function threeDigits(n) {
      if (n < 100) return twoDigits(n);
      const rem = n % 100;
      return `${ones[Math.floor(n / 100)]} Hundred${rem ? ' ' + twoDigits(rem) : ''}`;
    }

    if (rupees === 0 && paise === 0) return 'Rupees Zero Only';

    let rem = rupees;
    const parts = [];
    const crore = Math.floor(rem / 10000000);
    if (crore) { parts.push(`${crore < 100 ? twoDigits(crore) : threeDigits(crore)} Crore`); rem %= 10000000; }
    const lakh = Math.floor(rem / 100000);
    if (lakh) { parts.push(`${twoDigits(lakh)} Lakh`); rem %= 100000; }
    const thousand = Math.floor(rem / 1000);
    if (thousand) { parts.push(`${twoDigits(thousand)} Thousand`); rem %= 1000; }
    if (rem) parts.push(threeDigits(rem));

    let result = parts.length ? `Rupees ${parts.join(' ')}` : '';
    if (paise > 0) {
      result += `${result ? ' and ' : ''}${twoDigits(paise)} Paise`;
    }
    return `${result} Only`;
  }

  function sanitizePhoneForWa(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    if (digits.length === 10) return `91${digits}`;
    if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
    return digits;
  }

  function nextDocNumber(type, docsList) {
    const year = new Date().getFullYear();
    const prefix = type === 'Tax Invoice' ? 'INV' : type === 'Proforma Invoice' ? 'PI' : 'QT';
    const re = new RegExp(`^${prefix}-${year}-(\\d+)$`);
    let maxSeq = 0;
    for (const d of docsList) {
      const m = String(d.number || '').match(re);
      if (m) maxSeq = Math.max(maxSeq, Number(m[1]));
    }
    return `${prefix}-${year}-${String(maxSeq + 1).padStart(3, '0')}`;
  }

  // ---- Financial Calculation Engine ----
  function calculateDocTotals(doc, sellerState) {
    const isGst = doc.taxMode === 'gst';
    const isIntra = isGst && (doc.clientState === sellerState);
    let grossSubtotal = 0;
    let totalDiscount = 0;
    let taxableTotal = 0;
    let totalTax = 0;
    let cgst = 0;
    let sgst = 0;
    let igst = 0;

    const lineResults = (doc.items || []).map((item) => {
      const qty = Math.max(0, Number(item.qty) || 0);
      const rate = Math.max(0, Number(item.rate) || 0);
      const discPct = Math.min(100, Math.max(0, Number(item.discountPct) || 0));
      const gstRate = isGst ? Math.max(0, Number(item.gstRate) || 0) : 0;
      const base = qty * rate;
      const discAmt = base * (discPct / 100);
      const taxable = base - discAmt;
      const taxAmt = taxable * (gstRate / 100);
      const lineTotal = taxable + taxAmt;

      grossSubtotal += base;
      totalDiscount += discAmt;
      taxableTotal += taxable;
      totalTax += taxAmt;
      if (isIntra) {
        cgst += taxAmt / 2;
        sgst += taxAmt / 2;
      } else if (isGst) {
        igst += taxAmt;
      }

      return { ...item, base, discAmt, taxable, taxAmt, gstRateApplied: gstRate, lineTotal };
    });

    const exactGrand = taxableTotal + totalTax;
    const grandTotal = doc.roundOff ? Math.round(exactGrand) : Number(exactGrand.toFixed(2));
    const roundOffDelta = Number((grandTotal - exactGrand).toFixed(2));
    const advancePct = Math.min(100, Math.max(0, Number(doc.advancePct) || 0));
    const advanceAmount = advancePct > 0 ? Math.round(grandTotal * (advancePct / 100)) : 0;
    const balanceAmount = Number((grandTotal - advanceAmount).toFixed(2));

    return {
      isGst,
      isIntra,
      lineResults,
      grossSubtotal,
      totalDiscount,
      taxableTotal,
      cgst,
      sgst,
      igst,
      totalTax,
      roundOffDelta,
      grandTotal,
      advancePct,
      advanceAmount,
      balanceAmount
    };
  }

  // ---- Application State ----
  let profile = { ...DEFAULT_PROFILE, ...loadJson(STORAGE_KEY_PROFILE, {}) };
  let docs = loadJson(STORAGE_KEY_DOCS, null);
  if (!Array.isArray(docs) || docs.length === 0) {
    docs = createStarterDocs();
    saveJson(STORAGE_KEY_DOCS, docs);
  }
  let currentDoc = structuredClone(docs[0]);
  let activeWaTemplate = 'send';
  let pendingDeleteId = null;

  // ---- DOM Helpers ----
  const $ = (id) => document.getElementById(id);

  function populateStateSelect(selectEl) {
    const frag = document.createDocumentFragment();
    for (const [code, name] of INDIAN_STATES) {
      const opt = document.createElement('option');
      opt.value = code;
      opt.textContent = `${code} — ${name}`;
      frag.appendChild(opt);
    }
    selectEl.replaceChildren(frag);
  }

  let toastTimer;
  function showToast(msg) {
    const toast = $('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function flashSaved(label = 'Saved locally on this device') {
    const el = $('saveStatus');
    el.textContent = label;
    setTimeout(() => {
      if (el.textContent === label) el.textContent = 'Saved locally on this device';
    }, 2200);
  }

  function applyBrandChrome() {
    document.documentElement.style.setProperty('--doc-accent', profile.accent || '#0f766e');
    document.documentElement.style.setProperty('--accent', profile.accent || '#0f766e');
    $('headerBrandName').textContent = profile.hideWatermark && profile.name ? profile.name : 'QuoteSetu';
    $('headerBrandTag').textContent = profile.hideWatermark
      ? 'GST Quotes, Invoices & UPI Payments'
      : 'GST Quotes, Invoices & UPI QR Studio';
  }

  // ---- Builder Form Binding ----
  function syncFormFromCurrentDoc() {
    $('docNumber').value = currentDoc.number || '';
    $('docStatus').value = currentDoc.status || 'Draft';
    $('issueDate').value = currentDoc.issueDate || todayISO();
    $('dueDate').value = currentDoc.dueDate || todayISO(14);
    $('taxMode').value = currentDoc.taxMode || 'gst';
    $('advancePct').value = currentDoc.advancePct ?? 0;
    $('clientName').value = currentDoc.clientName || '';
    $('clientPhone').value = currentDoc.clientPhone || '';
    $('clientEmail').value = currentDoc.clientEmail || '';
    $('clientGstin').value = currentDoc.clientGstin || '';
    $('clientState').value = currentDoc.clientState || profile.state;
    $('clientAddress').value = currentDoc.clientAddress || '';
    $('docNotes').value = currentDoc.notes || '';
    $('roundOffToggle').checked = currentDoc.roundOff !== false;
    $('templateSelect').value = currentDoc.template || 'modern';

    document.querySelectorAll('.doc-type-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.doctype === currentDoc.type ? 'true' : 'false');
    });
    $('dueDateLabel').textContent = currentDoc.type === 'Quotation' ? 'Valid Until' : 'Due Date';
    $('btnConvertToInvoice').hidden = currentDoc.type === 'Tax Invoice';

    renderItemsEditor();
    renderInvoicePreview();
    updateGstPill();
  }

  function updateGstPill() {
    const pill = $('gstModePill');
    if (currentDoc.taxMode !== 'gst') {
      pill.textContent = 'Non-GST / Bill of Supply';
      pill.className = 'gst-pill nongst';
    } else if (currentDoc.clientState === profile.state) {
      pill.textContent = 'Intra-State: CGST + SGST';
      pill.className = 'gst-pill';
    } else {
      pill.textContent = 'Inter-State: IGST';
      pill.className = 'gst-pill igst';
    }
  }

  function renderItemsEditor() {
    const list = $('itemsList');
    const frag = document.createDocumentFragment();
    const totals = calculateDocTotals(currentDoc, profile.state);

    currentDoc.items.forEach((item, idx) => {
      const lineRes = totals.lineResults[idx];
      const card = document.createElement('div');
      card.className = 'item-card';
      card.dataset.itemId = item.id;

      const unitOptions = UNITS.map(
        (u) => `<option value="${u}"${item.unit === u ? ' selected' : ''}>${u}</option>`
      ).join('');
      const gstOptions = GST_RATES.map(
        (r) => `<option value="${r}"${Number(item.gstRate) === r ? ' selected' : ''}>${r}%</option>`
      ).join('');

      card.innerHTML = `
        <div class="item-top">
          <input type="text" data-field="name" placeholder="Service or product name" aria-label="Item ${idx + 1} name" value="${escapeHtml(item.name)}">
          <button type="button" class="icon-btn" data-action="remove-item" aria-label="Remove item ${idx + 1}" title="Remove item">✕</button>
        </div>
        <div class="field">
          <input type="text" data-field="details" placeholder="Optional scope / specification" aria-label="Item ${idx + 1} details" value="${escapeHtml(item.details || '')}">
        </div>
        <div class="item-metrics">
          <div class="field">
            <label>Qty</label>
            <input type="number" data-field="qty" min="0" step="any" value="${escapeHtml(item.qty)}">
          </div>
          <div class="field">
            <label>Unit</label>
            <select data-field="unit">${unitOptions}</select>
          </div>
          <div class="field">
            <label>Rate (₹)</label>
            <input type="number" data-field="rate" min="0" step="any" value="${escapeHtml(item.rate)}">
          </div>
          <div class="field">
            <label>Disc %</label>
            <input type="number" data-field="discountPct" min="0" max="100" step="any" value="${escapeHtml(item.discountPct ?? 0)}">
          </div>
        </div>
        <div class="item-sub">
          <div class="field">
            <label>HSN / SAC</label>
            <input type="text" data-field="hsn" class="mono" placeholder="998314" value="${escapeHtml(item.hsn || '')}">
          </div>
          <div class="field">
            <label>GST Rate</label>
            <select data-field="gstRate"${currentDoc.taxMode !== 'gst' ? ' disabled' : ''}>${gstOptions}</select>
          </div>
          <div class="item-total-readout tabular" data-role="line-total">${formatINR(lineRes.lineTotal)}</div>
        </div>
      `;
      frag.appendChild(card);
    });

    list.replaceChildren(frag);
  }

  function updateItemRowTotalsOnly() {
    const totals = calculateDocTotals(currentDoc, profile.state);
    currentDoc.items.forEach((item, idx) => {
      const card = $('itemsList').querySelector(`[data-item-id="${CSS.escape(item.id)}"]`);
      if (!card) return;
      const out = card.querySelector('[data-role="line-total"]');
      if (out) out.textContent = formatINR(totals.lineResults[idx].lineTotal);
    });
  }

  function persistCurrentDocQuietly() {
    const idx = docs.findIndex((d) => d.id === currentDoc.id);
    if (idx >= 0) {
      docs[idx] = structuredClone(currentDoc);
    } else {
      docs.unshift(structuredClone(currentDoc));
    }
    saveJson(STORAGE_KEY_DOCS, docs);
    updateBadgeCount();
  }

  function buildUpiUri(amount) {
    const upi = (profile.upi || '').trim();
    if (!upi || amount <= 0) return '';
    const pa = encodeURIComponent(upi).replaceAll('%40', '@');
    const pn = encodeURIComponent((profile.name || 'Merchant').slice(0, 40));
    const am = Number(amount).toFixed(2);
    const tn = encodeURIComponent(`${currentDoc.number || 'Payment'}`.slice(0, 40));
    return `upi://pay?pa=${pa}&pn=${pn}&am=${am}&cu=INR&tn=${tn}`;
  }

  function renderInvoicePreview() {
    const sheet = $('invoiceSheet');
    const template = currentDoc.template || 'modern';
    sheet.className = `invoice-sheet template-${template}`;
    const totals = calculateDocTotals(currentDoc, profile.state);

    const qrAmount = totals.advanceAmount > 0 ? totals.advanceAmount : totals.grandTotal;
    const qrLabel = totals.advanceAmount > 0 ? `Scan to pay ${currentDoc.advancePct}% advance` : 'Scan to pay via UPI';
    const upiUri = buildUpiUri(qrAmount);
    let qrHtml = '';
    if (upiUri && window.QuoteSetuQR) {
      try {
        const svg = window.QuoteSetuQR.toSvgString(upiUri, { size: 108, fg: '#0f172a', bg: '#ffffff', quiet: 4 });
        qrHtml = `
          <div class="qr-box">
            ${svg}
            <div class="qr-caption">${escapeHtml(qrLabel)}</div>
            <div class="qr-upi">${escapeHtml(profile.upi)}</div>
            <div class="qr-caption tabular" style="color:var(--doc-accent);">${escapeHtml(formatINR(qrAmount))}</div>
          </div>`;
      } catch {
        qrHtml = '';
      }
    }

    const sellerMetaLines = [
      profile.address,
      profile.phone ? `Phone: ${profile.phone}` : '',
      profile.email ? `Email: ${profile.email}` : '',
      profile.gstin && totals.isGst ? `GSTIN: ${profile.gstin}` : '',
      profile.pan ? `PAN: ${profile.pan}` : ''
    ].filter(Boolean).join('\n');

    const clientDetailLines = [
      currentDoc.clientAddress,
      currentDoc.clientPhone ? `Phone: ${currentDoc.clientPhone}` : '',
      currentDoc.clientEmail ? `Email: ${currentDoc.clientEmail}` : '',
      currentDoc.clientGstin ? `GSTIN: ${currentDoc.clientGstin.toUpperCase()}` : '',
      `State: ${stateLabel(currentDoc.clientState)}`
    ].filter(Boolean).join('\n');

    const docHeading = currentDoc.type === 'Tax Invoice' && !totals.isGst
      ? 'BILL OF SUPPLY'
      : (currentDoc.type || 'Quotation').toUpperCase();

    const rowsHtml = totals.lineResults.map((row, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>
          <div class="item-desc-title">${escapeHtml(row.name || 'Untitled item')}</div>
          ${row.details ? `<div class="item-desc-sub">${escapeHtml(row.details)}</div>` : ''}
        </td>
        <td class="mono">${escapeHtml(row.hsn || '—')}</td>
        <td class="num">${escapeHtml(row.qty)} ${escapeHtml(row.unit || '')}</td>
        <td class="num">${escapeHtml(formatINR(row.rate))}</td>
        ${totals.totalDiscount > 0 ? `<td class="num">${row.discountPct > 0 ? `${escapeHtml(row.discountPct)}%` : '—'}</td>` : ''}
        ${totals.isGst ? `<td class="num">${escapeHtml(row.gstRateApplied)}%</td>` : ''}
        <td class="num"><strong>${escapeHtml(formatINR(row.lineTotal))}</strong></td>
      </tr>
    `).join('');

    const taxRowsHtml = totals.isGst
      ? (totals.isIntra
        ? `<tr><td>CGST</td><td>${escapeHtml(formatINR(totals.cgst, true))}</td></tr>
           <tr><td>SGST</td><td>${escapeHtml(formatINR(totals.sgst, true))}</td></tr>`
        : `<tr><td>IGST</td><td>${escapeHtml(formatINR(totals.igst, true))}</td></tr>`)
      : '';

    const logoHtml = profile.logoDataUrl
      ? `<img src="${escapeHtml(profile.logoDataUrl)}" alt="${escapeHtml(profile.name)} logo" class="seller-logo">`
      : '';

    const watermarkHtml = profile.hideWatermark
      ? `<span>This is a computer-generated ${escapeHtml(currentDoc.type.toLowerCase())}.</span>`
      : `<span>Generated with <strong>QuoteSetu</strong> • Computer-generated document</span>`;

    sheet.innerHTML = `
      <div>
        <div class="sheet-header">
          <div class="seller-brand">
            ${logoHtml}
            <div>
              <h2 class="seller-name">${escapeHtml(profile.name || 'Your Business Name')}</h2>
              <div class="seller-meta">${escapeHtml(sellerMetaLines)}</div>
            </div>
          </div>
          <div class="doc-badge-block">
            <p class="doc-kind-label">${escapeHtml(docHeading)}</p>
            <div class="doc-number-line"># ${escapeHtml(currentDoc.number || 'DRAFT')}</div>
            <div class="doc-dates-grid">
              <div><strong>Date:</strong> ${escapeHtml(formatDateDisplay(currentDoc.issueDate))}</div>
              <div><strong>${currentDoc.type === 'Quotation' ? 'Valid Until:' : 'Due Date:'}</strong> ${escapeHtml(formatDateDisplay(currentDoc.dueDate))}</div>
              <div><strong>Status:</strong> ${escapeHtml(currentDoc.status || 'Draft')}</div>
            </div>
          </div>
        </div>

        <div class="sheet-parties">
          <div>
            <p class="party-label">Bill To</p>
            <p class="party-name">${escapeHtml(currentDoc.clientName || 'Client Name')}</p>
            <div class="party-detail">${escapeHtml(clientDetailLines)}</div>
          </div>
          <div class="supply-box">
            <div class="supply-row">
              <span>Origin State</span>
              <strong>${escapeHtml(stateLabel(profile.state))}</strong>
            </div>
            <div class="supply-row">
              <span>Place of Supply</span>
              <strong>${escapeHtml(stateLabel(currentDoc.clientState))}</strong>
            </div>
            <div class="supply-row">
              <span>Tax Treatment</span>
              <strong>${totals.isGst ? (totals.isIntra ? 'Intra-State (CGST/SGST)' : 'Inter-State (IGST)') : 'Non-GST / Composition'}</strong>
            </div>
            <div class="supply-row">
              <span>Currency</span>
              <strong>INR (₹)</strong>
            </div>
          </div>
        </div>

        <table class="sheet-table">
          <thead>
            <tr>
              <th style="inline-size:28px;">#</th>
              <th>Description</th>
              <th>HSN/SAC</th>
              <th class="num">Qty</th>
              <th class="num">Rate</th>
              ${totals.totalDiscount > 0 ? '<th class="num">Disc</th>' : ''}
              ${totals.isGst ? '<th class="num">GST</th>' : ''}
              <th class="num">Amount</th>
            </tr>
          </thead>
          <tbody>${rowsHtml || `<tr><td colspan="8" style="text-align:center;color:#64748b;">Add line items on the left to build this document.</td></tr>`}</tbody>
        </table>

        <div class="sheet-totals-grid">
          <div class="words-box">
            <div class="words-label">Amount in Words (INR)</div>
            <div class="words-value">${escapeHtml(amountToIndianWords(totals.grandTotal))}</div>
          </div>
          <table class="totals-table">
            <tbody>
              <tr><td>Subtotal</td><td>${escapeHtml(formatINR(totals.grossSubtotal, true))}</td></tr>
              ${totals.totalDiscount > 0 ? `<tr><td>Total Discount</td><td>− ${escapeHtml(formatINR(totals.totalDiscount, true))}</td></tr>` : ''}
              <tr><td>Taxable Value</td><td>${escapeHtml(formatINR(totals.taxableTotal, true))}</td></tr>
              ${taxRowsHtml}
              ${Math.abs(totals.roundOffDelta) > 0.001 ? `<tr><td>Round Off</td><td>${totals.roundOffDelta >= 0 ? '+' : '−'} ${escapeHtml(formatINR(Math.abs(totals.roundOffDelta), true))}</td></tr>` : ''}
              <tr class="grand-row"><td>Grand Total</td><td>${escapeHtml(formatINR(totals.grandTotal))}</td></tr>
              ${totals.advanceAmount > 0 ? `
                <tr class="advance-row"><td>Advance Payable (${escapeHtml(totals.advancePct)}%)</td><td>${escapeHtml(formatINR(totals.advanceAmount))}</td></tr>
                <tr><td>Balance on Delivery</td><td>${escapeHtml(formatINR(totals.balanceAmount))}</td></tr>
              ` : ''}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <div class="sheet-bottom">
          <div>
            <p class="party-label">Bank &amp; Payment Details</p>
            <div class="bank-block">${escapeHtml(profile.bank || 'Add bank details in Business Profile.')}${profile.upi ? `\nUPI ID: ${escapeHtml(profile.upi)}` : ''}</div>
          </div>
          <div>
            <p class="party-label">Notes &amp; Terms</p>
            <div class="terms-block">${escapeHtml(currentDoc.notes || 'Payment due as per agreed milestones.')}</div>
          </div>
          ${qrHtml}
        </div>
        <div class="sheet-footer">
          ${watermarkHtml}
          <div class="sig-line">
            <div class="sig-line-rule"></div>
            <div>For <strong>${escapeHtml(profile.name || 'Authorized Signatory')}</strong></div>
            <div>Authorized Signatory</div>
          </div>
        </div>
      </div>
    `;
  }

  // ---- Ledger / Documents Tab ----
  function updateBadgeCount() {
    $('docCountBadge').textContent = String(docs.length);
  }

  function renderLedger() {
    let collected = 0, collectedCnt = 0;
    let pending = 0, pendingCnt = 0;
    let pipeline = 0, pipelineCnt = 0;
    let gstBilled = 0;

    for (const d of docs) {
      const t = calculateDocTotals(d, profile.state);
      if (d.status === 'Paid') {
        collected += t.grandTotal;
        collectedCnt++;
        gstBilled += t.totalTax;
      } else if (d.type !== 'Quotation' && (d.status === 'Sent' || d.status === 'Overdue' || d.status === 'Approved')) {
        pending += t.grandTotal;
        pendingCnt++;
        gstBilled += t.totalTax;
      } else if (d.type === 'Quotation') {
        pipeline += t.grandTotal;
        pipelineCnt++;
      }
    }

    $('kpiCollected').textContent = formatINR(collected);
    $('kpiCollectedSub').textContent = `${collectedCnt} paid document${collectedCnt === 1 ? '' : 's'}`;
    $('kpiPending').textContent = formatINR(pending);
    $('kpiPendingSub').textContent = `${pendingCnt} unpaid invoice${pendingCnt === 1 ? '' : 's'} / proforma`;
    $('kpiPipeline').textContent = formatINR(pipeline);
    $('kpiPipelineSub').textContent = `${pipelineCnt} quotation${pipelineCnt === 1 ? '' : 's'}`;
    $('kpiGst').textContent = formatINR(Math.round(gstBilled));

    const query = $('ledgerSearch').value.trim().toLowerCase();
    const statusFilter = $('ledgerStatusFilter').value;
    const typeFilter = $('ledgerTypeFilter').value;

    const filtered = docs.filter((d) => {
      if (statusFilter !== 'All' && d.status !== statusFilter) return false;
      if (typeFilter !== 'All' && d.type !== typeFilter) return false;
      if (query) {
        const hay = `${d.number} ${d.clientName} ${d.clientPhone} ${d.clientGstin} ${d.type}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    const tbody = $('ledgerBody');
    const frag = document.createDocumentFragment();
    const statuses = ['Draft', 'Sent', 'Approved', 'Paid', 'Overdue'];

    for (const d of filtered) {
      const t = calculateDocTotals(d, profile.state);
      const tr = document.createElement('tr');
      const statusOpts = statuses
        .map((s) => `<option value="${s}"${d.status === s ? ' selected' : ''}>${s}</option>`)
        .join('');

      tr.innerHTML = `
        <th scope="row">${escapeHtml(d.number || 'DRAFT')}</th>
        <td>${escapeHtml(d.type)}</td>
        <td>
          <strong>${escapeHtml(d.clientName || 'Unnamed Client')}</strong>
          ${d.clientState ? `<div style="font-size:11px;color:var(--ink-muted);">${escapeHtml(stateName(d.clientState))}</div>` : ''}
        </td>
        <td class="tabular">${escapeHtml(formatDateDisplay(d.issueDate))}</td>
        <td class="num"><strong>${escapeHtml(formatINR(t.grandTotal))}</strong></td>
        <td>
          <select class="status-select" data-action="status-change" data-doc-id="${escapeHtml(d.id)}" data-status="${escapeHtml(d.status)}" aria-label="Status for ${escapeHtml(d.number)}">
            ${statusOpts}
          </select>
        </td>
        <td class="num">
          <div class="row-actions">
            <button type="button" class="btn btn-sm" data-action="edit-doc" data-doc-id="${escapeHtml(d.id)}">Edit</button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="wa-doc" data-doc-id="${escapeHtml(d.id)}">WhatsApp</button>
            <button type="button" class="icon-btn" data-action="delete-doc" data-doc-id="${escapeHtml(d.id)}" aria-label="Delete ${escapeHtml(d.number)}" title="Delete">✕</button>
          </div>
        </td>
      `;
      frag.appendChild(tr);
    }

    tbody.replaceChildren(frag);
    $('ledgerEmpty').hidden = filtered.length > 0;
  }

  // ---- WhatsApp Follow-Up Studio ----
  function populateWaDocSelect(preferredId) {
    const sel = $('waDocSelect');
    const frag = document.createDocumentFragment();
    for (const d of docs) {
      const opt = document.createElement('option');
      opt.value = d.id;
      const shortType = d.type === 'Tax Invoice' ? 'INV' : d.type === 'Proforma Invoice' ? 'PI' : 'QT';
      opt.textContent = `${d.number} — ${d.clientName || 'Client'} (${shortType})`;
      frag.appendChild(opt);
    }
    sel.replaceChildren(frag);
    if (preferredId && docs.some((d) => d.id === preferredId)) {
      sel.value = preferredId;
    } else if (currentDoc && docs.some((d) => d.id === currentDoc.id)) {
      sel.value = currentDoc.id;
    }
    syncWaPhoneFromSelectedDoc();
    renderWaMessage();
  }

  function syncWaPhoneFromSelectedDoc() {
    const d = docs.find((x) => x.id === $('waDocSelect').value);
    if (d) $('waPhoneInput').value = d.clientPhone || '';
  }

  function renderWaMessage() {
    const d = docs.find((x) => x.id === $('waDocSelect').value) || currentDoc;
    if (!d) return;
    const t = calculateDocTotals(d, profile.state);
    const choice = $('waAmountChoice').value;
    const chosenAmt = choice === 'advance' && t.advanceAmount > 0
      ? t.advanceAmount
      : choice === 'balance' && t.advanceAmount > 0
        ? t.balanceAmount
        : t.grandTotal;
    const amtLabel = choice === 'advance' && t.advanceAmount > 0
      ? `${formatINR(chosenAmt)} (${t.advancePct}% advance)`
      : choice === 'balance' && t.advanceAmount > 0
        ? `${formatINR(chosenAmt)} (remaining balance)`
        : `${formatINR(chosenAmt)}`;

    const client = d.clientName || 'there';
    const biz = profile.name || 'our team';
    const upiLine = profile.upi ? `\nUPI ID: ${profile.upi}` : '';
    const dueStr = formatDateDisplay(d.dueDate);
    let msg = '';

    switch (activeWaTemplate) {
      case 'advance':
        msg = `Hi ${client},\n\nThank you for confirming ${d.type} #${d.number} with ${biz}! To lock in our start date, please share the ${amtLabel} deposit.\n\nTotal Project Value: ${formatINR(t.grandTotal)}${upiLine}\n\nPlease reply with a screenshot once sent and we'll kick off right away. Thanks!`;
        break;
      case 'reminder':
        msg = `Hi ${client},\n\nHope your week is going well! Quick friendly reminder regarding ${d.type} #${d.number} for ${amtLabel} (due ${dueStr}).${upiLine}\n\nLet us know if you need the PDF resent or have any questions. Thank you!\n— ${biz}`;
        break;
      case 'overdue':
        msg = `Hi ${client},\n\nFollowing up on ${d.type} #${d.number} for ${amtLabel}, which was due on ${dueStr}. We haven't received confirmation yet—could you please share an update on the payment timeline?${upiLine}\n\nIf you've already processed it, kindly ignore this message and share the reference ID. Thanks!\n— ${biz}`;
        break;
      case 'send':
      default:
        msg = `Hi ${client},\n\nPlease find attached our ${d.type} #${d.number} from ${biz}.\n\nAmount: ${amtLabel}\n${d.type === 'Quotation' ? 'Valid Until' : 'Due Date'}: ${dueStr}${upiLine}\n\nHappy to walk through the scope on a quick call if you have any questions. Looking forward to hearing from you!`;
        break;
    }

    $('waMessageText').textContent = msg;
    const phoneDigits = sanitizePhoneForWa($('waPhoneInput').value);
    const waUrl = phoneDigits
      ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    $('waLaunchLink').href = waUrl;
  }

  // ---- Tab Switching (with focusgroup + hidden=until-found support) ----
  const tabs = Array.from(document.querySelectorAll('.tab-btn'));
  const panels = tabs.map((t) => document.getElementById(t.dataset.panel));

  function selectTab(selectedTab, moveFocus = false) {
    tabs.forEach((tab, i) => {
      const active = tab === selectedTab;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.toggleAttribute('focusgroupstart', active);
      const panel = panels[i];
      if (active) {
        panel.hidden = false;
        panel.setAttribute('tabindex', '0');
      } else {
        panel.hidden = 'until-found';
        panel.removeAttribute('tabindex');
      }
    });
    selectedTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (moveFocus) selectedTab.focus();
    if (selectedTab.id === 'tab-documents') renderLedger();
    if (selectedTab.id === 'tab-whatsapp') populateWaDocSelect(currentDoc.id);
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        selectTab(tabs[(idx + 1) % tabs.length], true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        selectTab(tabs[(idx - 1 + tabs.length) % tabs.length], true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        selectTab(tabs[0], true);
      } else if (e.key === 'End') {
        e.preventDefault();
        selectTab(tabs[tabs.length - 1], true);
      }
    });
  });

  panels.forEach((panel, idx) => {
    panel.addEventListener('beforematch', () => selectTab(tabs[idx]));
  });

  // ---- Copy Button (Invoker Commands + Fallback per Modern Web Guidance) ----
  const copyTimers = new WeakMap();
  let lastCopyAnnouncement = '';

  function legacyCopy(text) {
    const prev = document.activeElement;
    const field = Object.assign(document.createElement('textarea'), { value: text });
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
    document.body.append(field);
    field.select();
    try {
      return document.execCommand('copy');
    } finally {
      field.remove();
      prev?.focus({ preventScroll: true });
    }
  }

  function reportCopy(button, ok) {
    const tip = button.nextElementSibling;
    clearTimeout(copyTimers.get(button));
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');
    let msg = ok ? 'Copied' : 'Copy failed';
    if (msg === lastCopyAnnouncement) msg += '\u00A0';
    lastCopyAnnouncement = msg;
    if (tip) tip.textContent = '';
    void button.offsetWidth;
    button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
    if (tip) requestAnimationFrame(() => { tip.textContent = msg; });
    copyTimers.set(button, setTimeout(() => {
      button.removeAttribute('data-copied');
      button.removeAttribute('data-failed');
      if (tip) tip.textContent = '';
    }, 2000));
  }

  async function handleCopy(button, target) {
    const text = target.matches('input, textarea') ? target.value : target.innerText.trim();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      reportCopy(button, true);
    } catch {
      reportCopy(button, legacyCopy(text));
    }
  }

  if ('CommandEvent' in window) {
    document.addEventListener('command', (e) => {
      if (e.command === '--copy') handleCopy(e.source, e.target);
    }, true);
  } else {
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented) return;
      const btn = e.target.closest('button[command="--copy"]');
      if (!btn) return;
      const target = document.getElementById(btn.getAttribute('commandfor'));
      if (target) handleCopy(btn, target);
    });
  }

  // ---- Dialog Light-Dismiss Fallback (Safari) ----
  document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const inside = (
          rect.top <= event.clientY && event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX && event.clientX <= rect.left + rect.width
        );
        if (!inside) dialog.close();
      });
    }
  });

  // ---- Consistent ARIA sync for :user-invalid ----
  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.classList.add('visually-hidden');
  document.body.append(announcer);
  let announceTimer;
  let announcedField;
  const flagged = new WeakSet();
  const announced = new WeakSet();

  const syncAria = (el, announce = false) => {
    if (!el.matches?.('input, select, textarea')) return;
    let invalid = false;
    try {
      invalid = el.matches(':user-invalid');
    } catch {
      invalid = false;
    }
    if (invalid) {
      if (announce && !announced.has(el)) {
        const err = document.getElementById(el.dataset.error);
        if (err) {
          const label = el.labels?.[0] ? `${el.labels[0].textContent.trim()}: ` : '';
          clearTimeout(announceTimer);
          announcer.textContent = '';
          announcedField = el;
          announceTimer = setTimeout(() => { announcer.textContent = label + err.textContent.trim(); }, 500);
        }
        announced.add(el);
      }
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        announcer.textContent = '';
      }
    }
  };

  document.querySelectorAll('input, select, textarea').forEach((el) => syncAria(el));
  document.addEventListener('blur', (e) => syncAria(e.target, true), true);
  document.addEventListener('input', (e) => {
    if (e.target.hasAttribute('aria-invalid')) syncAria(e.target);
  });
  document.addEventListener('change', (e) => syncAria(e.target, true), true);

  // ---- Event Wiring: Builder ----
  function wireBuilderInputs() {
    const simpleBindings = [
      ['docNumber', 'number'],
      ['docStatus', 'status'],
      ['issueDate', 'issueDate'],
      ['dueDate', 'dueDate'],
      ['taxMode', 'taxMode'],
      ['advancePct', 'advancePct'],
      ['clientName', 'clientName'],
      ['clientPhone', 'clientPhone'],
      ['clientEmail', 'clientEmail'],
      ['clientGstin', 'clientGstin'],
      ['clientState', 'clientState'],
      ['clientAddress', 'clientAddress'],
      ['docNotes', 'notes'],
      ['templateSelect', 'template']
    ];

    for (const [id, field] of simpleBindings) {
      const el = $(id);
      const evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, () => {
        currentDoc[field] = field === 'advancePct' ? Number(el.value) || 0 : el.value;
        if (field === 'taxMode') renderItemsEditor();
        if (field === 'taxMode' || field === 'clientState') updateGstPill();
        renderInvoicePreview();
        persistCurrentDocQuietly();
      });
    }

    $('roundOffToggle').addEventListener('change', (e) => {
      currentDoc.roundOff = e.target.checked;
      renderInvoicePreview();
      persistCurrentDocQuietly();
    });

    document.querySelectorAll('.doc-type-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextType = btn.dataset.doctype;
        currentDoc.type = nextType;
        document.querySelectorAll('.doc-type-btn').forEach((b) => {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        $('dueDateLabel').textContent = nextType === 'Quotation' ? 'Valid Until' : 'Due Date';
        $('btnConvertToInvoice').hidden = nextType === 'Tax Invoice';
        renderInvoicePreview();
        persistCurrentDocQuietly();
      });
    });

    $('btnAddItem').addEventListener('click', () => {
      currentDoc.items.push({
        id: `it-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name: '',
        details: '',
        hsn: '',
        qty: 1,
        unit: 'Nos',
        rate: 0,
        discountPct: 0,
        gstRate: 18
      });
      renderItemsEditor();
      renderInvoicePreview();
      persistCurrentDocQuietly();
      const lastCard = $('itemsList').lastElementChild;
      lastCard?.querySelector('[data-field="name"]')?.focus();
    });

    $('itemsList').addEventListener('input', (e) => {
      const card = e.target.closest('.item-card');
      const field = e.target.dataset.field;
      if (!card || !field) return;
      const item = currentDoc.items.find((it) => it.id === card.dataset.itemId);
      if (!item) return;
      item[field] = ['qty', 'rate', 'discountPct', 'gstRate'].includes(field)
        ? Number(e.target.value) || 0
        : e.target.value;
      updateItemRowTotalsOnly();
      renderInvoicePreview();
      persistCurrentDocQuietly();
    });

    $('itemsList').addEventListener('change', (e) => {
      const card = e.target.closest('.item-card');
      const field = e.target.dataset.field;
      if (!card || !field) return;
      const item = currentDoc.items.find((it) => it.id === card.dataset.itemId);
      if (!item) return;
      item[field] = ['qty', 'rate', 'discountPct', 'gstRate'].includes(field)
        ? Number(e.target.value) || 0
        : e.target.value;
      updateItemRowTotalsOnly();
      renderInvoicePreview();
      persistCurrentDocQuietly();
    });

    $('itemsList').addEventListener('click', (e) => {
      const removeBtn = e.target.closest('[data-action="remove-item"]');
      if (!removeBtn) return;
      const card = removeBtn.closest('.item-card');
      if (!card) return;
      if (currentDoc.items.length === 1) {
        showToast('A document needs at least one line item.');
        return;
      }
      currentDoc.items = currentDoc.items.filter((it) => it.id !== card.dataset.itemId);
      renderItemsEditor();
      renderInvoicePreview();
      persistCurrentDocQuietly();
    });

    $('btnClearClient').addEventListener('click', () => {
      currentDoc.clientName = '';
      currentDoc.clientPhone = '';
      currentDoc.clientEmail = '';
      currentDoc.clientGstin = '';
      currentDoc.clientAddress = '';
      syncFormFromCurrentDoc();
      persistCurrentDocQuietly();
    });

    $('btnSaveDoc').addEventListener('click', () => {
      persistCurrentDocQuietly();
      flashSaved(`Saved ${currentDoc.number}`);
      showToast(`${currentDoc.type} ${currentDoc.number} saved.`);
    });

    $('btnDuplicateCurrent').addEventListener('click', () => {
      const copy = structuredClone(currentDoc);
      copy.id = `doc-${Date.now()}`;
      copy.number = nextDocNumber(copy.type, docs);
      copy.status = 'Draft';
      copy.issueDate = todayISO();
      copy.dueDate = todayISO(14);
      docs.unshift(copy);
      currentDoc = copy;
      saveJson(STORAGE_KEY_DOCS, docs);
      updateBadgeCount();
      syncFormFromCurrentDoc();
      showToast(`Duplicated as ${copy.number}`);
    });

    $('btnConvertToInvoice').addEventListener('click', () => {
      const inv = structuredClone(currentDoc);
      inv.id = `doc-${Date.now()}`;
      inv.type = 'Tax Invoice';
      inv.number = nextDocNumber('Tax Invoice', docs);
      inv.status = 'Sent';
      inv.issueDate = todayISO();
      inv.dueDate = todayISO(14);
      docs.unshift(inv);
      currentDoc = inv;
      saveJson(STORAGE_KEY_DOCS, docs);
      updateBadgeCount();
      syncFormFromCurrentDoc();
      showToast(`Converted to Tax Invoice ${inv.number}`);
    });

    $('btnNewDoc').addEventListener('click', () => {
      const fresh = {
        id: `doc-${Date.now()}`,
        type: 'Quotation',
        number: nextDocNumber('Quotation', docs),
        status: 'Draft',
        issueDate: todayISO(),
        dueDate: todayISO(14),
        taxMode: profile.gstin ? 'gst' : 'nongst',
        advancePct: 50,
        roundOff: true,
        template: currentDoc.template || 'modern',
        clientName: '',
        clientPhone: '',
        clientEmail: '',
        clientGstin: '',
        clientState: profile.state,
        clientAddress: '',
        notes: '1. 50% advance to start work.\n2. Balance due upon completion.\n3. Quotation valid for 14 days.',
        items: [
          {
            id: `it-${Date.now()}`,
            name: '',
            details: '',
            hsn: '998314',
            qty: 1,
            unit: 'Project',
            rate: 0,
            discountPct: 0,
            gstRate: 18
          }
        ]
      };
      docs.unshift(fresh);
      currentDoc = fresh;
      saveJson(STORAGE_KEY_DOCS, docs);
      updateBadgeCount();
      selectTab($('tab-builder'));
      syncFormFromCurrentDoc();
      $('clientName').focus();
      showToast(`Created ${fresh.number}`);
    });

    $('btnQuickWa').addEventListener('click', () => {
      persistCurrentDocQuietly();
      selectTab($('tab-whatsapp'));
      populateWaDocSelect(currentDoc.id);
    });

    const printHandler = () => {
      selectTab($('tab-builder'));
      document.title = `${currentDoc.number || 'Document'} - ${currentDoc.clientName || profile.name}`;
      window.print();
      setTimeout(() => { document.title = 'QuoteSetu — GST Quotation, Tax Invoice & UPI QR Studio'; }, 400);
    };
    $('btnPrintPdf').addEventListener('click', printHandler);
    $('btnPrintPdfSecondary').addEventListener('click', printHandler);

    // Mobile editor/preview switch
    $('mobileEditorBtn').addEventListener('click', () => {
      $('builderLayout').dataset.mobileView = 'editor';
      $('mobileEditorBtn').setAttribute('aria-pressed', 'true');
      $('mobilePreviewBtn').setAttribute('aria-pressed', 'false');
    });
    $('mobilePreviewBtn').addEventListener('click', () => {
      $('builderLayout').dataset.mobileView = 'preview';
      $('mobileEditorBtn').setAttribute('aria-pressed', 'false');
      $('mobilePreviewBtn').setAttribute('aria-pressed', 'true');
    });
  }

  // ---- Event Wiring: Ledger ----
  function wireLedger() {
    ['ledgerSearch', 'ledgerStatusFilter', 'ledgerTypeFilter'].forEach((id) => {
      const evt = id === 'ledgerSearch' ? 'input' : 'change';
      $(id).addEventListener(evt, renderLedger);
    });

    $('ledgerBody').addEventListener('change', (e) => {
      if (e.target.dataset.action === 'status-change') {
        const id = e.target.dataset.docId;
        const doc = docs.find((d) => d.id === id);
        if (!doc) return;
        doc.status = e.target.value;
        e.target.dataset.status = e.target.value;
        if (currentDoc.id === id) {
          currentDoc.status = doc.status;
          $('docStatus').value = doc.status;
          renderInvoicePreview();
        }
        saveJson(STORAGE_KEY_DOCS, docs);
        renderLedger();
        showToast(`${doc.number} marked ${doc.status}`);
      }
    });

    $('ledgerBody').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const id = btn.dataset.docId;
      const doc = docs.find((d) => d.id === id);
      if (!doc) return;

      if (btn.dataset.action === 'edit-doc') {
        currentDoc = structuredClone(doc);
        selectTab($('tab-builder'));
        syncFormFromCurrentDoc();
      } else if (btn.dataset.action === 'wa-doc') {
        selectTab($('tab-whatsapp'));
        populateWaDocSelect(id);
      } else if (btn.dataset.action === 'delete-doc') {
        pendingDeleteId = id;
        $('confirmMessage').textContent = `This will permanently remove ${doc.type} ${doc.number} (${doc.clientName || 'Unnamed Client'}) from this browser.`;
        $('confirmDialog').showModal();
      }
    });

    $('confirmDialog').addEventListener('close', () => {
      if ($('confirmDialog').returnValue === 'confirm' && pendingDeleteId) {
        docs = docs.filter((d) => d.id !== pendingDeleteId);
        if (currentDoc.id === pendingDeleteId) {
          currentDoc = docs[0] ? structuredClone(docs[0]) : {
            id: `doc-${Date.now()}`, type: 'Quotation', number: nextDocNumber('Quotation', docs),
            status: 'Draft', issueDate: todayISO(), dueDate: todayISO(14), taxMode: 'gst',
            advancePct: 50, roundOff: true, template: 'modern', clientName: '', clientPhone: '',
            clientEmail: '', clientGstin: '', clientState: profile.state, clientAddress: '',
            notes: '', items: [{ id: `it-${Date.now()}`, name: '', details: '', hsn: '', qty: 1, unit: 'Nos', rate: 0, discountPct: 0, gstRate: 18 }]
          };
          syncFormFromCurrentDoc();
        }
        saveJson(STORAGE_KEY_DOCS, docs);
        updateBadgeCount();
        renderLedger();
        showToast('Document deleted.');
      }
      pendingDeleteId = null;
    });

    // GSTR-1 Ready CSV Export
    $('btnExportCsv').addEventListener('click', () => {
      const headers = [
        'Doc Number', 'Type', 'Status', 'Issue Date', 'Due Date',
        'Client Name', 'Client GSTIN', 'Place of Supply', 'Taxable Value (INR)',
        'CGST (INR)', 'SGST (INR)', 'IGST (INR)', 'Total Tax (INR)', 'Grand Total (INR)'
      ];
      const rows = [headers.map(csvSafe).join(',')];
      for (const d of docs) {
        const t = calculateDocTotals(d, profile.state);
        rows.push([
          d.number, d.type, d.status, d.issueDate, d.dueDate,
          d.clientName, d.clientGstin, stateLabel(d.clientState),
          t.taxableTotal.toFixed(2), t.cgst.toFixed(2), t.sgst.toFixed(2),
          t.igst.toFixed(2), t.totalTax.toFixed(2), t.grandTotal.toFixed(2)
        ].map(csvSafe).join(','));
      }
      const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement('a'), {
        href: url, download: `QuoteSetu-GSTR1-${todayISO()}.csv`
      });
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Exported GSTR-1 CSV.');
    });

    // JSON Backup & Restore
    $('btnBackupJson').addEventListener('click', () => {
      const payload = JSON.stringify({ exportedAt: new Date().toISOString(), profile, docs }, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement('a'), {
        href: url, download: `QuoteSetu-Backup-${todayISO()}.json`
      });
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Backup JSON downloaded.');
    });

    $('restoreJsonInput').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        if (!Array.isArray(parsed.docs)) throw new Error('Invalid backup format');
        if (parsed.profile && typeof parsed.profile === 'object') {
          profile = { ...DEFAULT_PROFILE, ...parsed.profile };
          saveJson(STORAGE_KEY_PROFILE, profile);
          applyBrandChrome();
        }
        docs = parsed.docs;
        if (docs[0]) currentDoc = structuredClone(docs[0]);
        saveJson(STORAGE_KEY_DOCS, docs);
        updateBadgeCount();
        syncFormFromCurrentDoc();
        renderLedger();
        showToast(`Restored ${docs.length} documents.`);
      } catch {
        showToast('Could not read backup file. Select a valid QuoteSetu JSON.');
      }
      e.target.value = '';
    });
  }

  // ---- Event Wiring: WhatsApp Studio ----
  function wireWhatsapp() {
    $('waDocSelect').addEventListener('change', () => {
      syncWaPhoneFromSelectedDoc();
      renderWaMessage();
    });
    $('waPhoneInput').addEventListener('input', renderWaMessage);
    $('waAmountChoice').addEventListener('change', renderWaMessage);

    document.querySelectorAll('.wa-tpl-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeWaTemplate = btn.dataset.watpl;
        document.querySelectorAll('.wa-tpl-card').forEach((b) => {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        renderWaMessage();
      });
    });
  }

  // ---- Event Wiring: Settings Modal ----
  function renderAccentSwatches(selected) {
    const row = $('accentSwatches');
    const frag = document.createDocumentFragment();
    for (const sw of ACCENT_COLORS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch';
      btn.style.backgroundColor = sw.value;
      btn.dataset.color = sw.value;
      btn.setAttribute('aria-label', sw.name);
      btn.setAttribute('aria-pressed', sw.value === selected ? 'true' : 'false');
      frag.appendChild(btn);
    }
    row.replaceChildren(frag);
  }

  let draftLogo = profile.logoDataUrl || '';
  let draftAccent = profile.accent || '#0f766e';

  function openSettings() {
    $('bizName').value = profile.name || '';
    $('bizGstin').value = profile.gstin || '';
    $('bizState').value = profile.state || '27';
    $('bizPhone').value = profile.phone || '';
    $('bizEmail').value = profile.email || '';
    $('bizAddress').value = profile.address || '';
    $('bizUpi').value = profile.upi || '';
    $('bizPan').value = profile.pan || '';
    $('bizBank').value = profile.bank || '';
    $('bizHideWatermark').checked = Boolean(profile.hideWatermark);
    draftLogo = profile.logoDataUrl || '';
    draftAccent = profile.accent || '#0f766e';
    updateLogoThumb();
    renderAccentSwatches(draftAccent);
    $('settingsDialog').showModal();
  }

  function updateLogoThumb() {
    const img = $('logoPreviewThumb');
    const rm = $('btnRemoveLogo');
    if (draftLogo) {
      img.src = draftLogo;
      img.hidden = false;
      rm.hidden = false;
    } else {
      img.removeAttribute('src');
      img.hidden = true;
      rm.hidden = true;
    }
  }

  function wireSettings() {
    $('btnOpenSettings').addEventListener('click', openSettings);
    $('btnCloseSettings').addEventListener('click', () => $('settingsDialog').close());
    $('btnCancelSettings').addEventListener('click', () => $('settingsDialog').close());

    $('accentSwatches').addEventListener('click', (e) => {
      const btn = e.target.closest('.swatch');
      if (!btn) return;
      draftAccent = btn.dataset.color;
      renderAccentSwatches(draftAccent);
    });

    $('logoFileInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > 400 * 1024) {
        showToast('Please pick a logo smaller than 400 KB.');
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        draftLogo = String(reader.result || '');
        updateLogoThumb();
      };
      reader.readAsDataURL(file);
    });

    $('btnRemoveLogo').addEventListener('click', () => {
      draftLogo = '';
      $('logoFileInput').value = '';
      updateLogoThumb();
    });

    $('settingsForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      if (!form.checkValidity()) {
        const firstInvalid = form.querySelector(':invalid');
        if (firstInvalid) {
          syncAria(firstInvalid, true);
          firstInvalid.focus();
        }
        return;
      }
      profile = {
        name: $('bizName').value.trim(),
        gstin: $('bizGstin').value.trim().toUpperCase(),
        state: $('bizState').value,
        phone: $('bizPhone').value.trim(),
        email: $('bizEmail').value.trim(),
        address: $('bizAddress').value.trim(),
        upi: $('bizUpi').value.trim(),
        pan: $('bizPan').value.trim().toUpperCase(),
        bank: $('bizBank').value.trim(),
        accent: draftAccent,
        logoDataUrl: draftLogo,
        hideWatermark: $('bizHideWatermark').checked
      };
      saveJson(STORAGE_KEY_PROFILE, profile);
      applyBrandChrome();
      updateGstPill();
      renderInvoicePreview();
      $('settingsDialog').close();
      showToast('Business profile saved.');
    });
  }

  // ---- Industry Demo Presets (for instant niche pitches & onboarding) ----
  const NICHE_PRESETS = {
    solar: {
      label: 'Solar Rooftop Installer',
      sellerName: 'SuryaPeak Energy Solutions',
      sellerUpi: 'suryapeak@okhdfcbank',
      accent: '#166534',
      clientName: 'Deshmukh Residency CHS',
      clientState: '27',
      clientAddress: 'Sector 19, Vashi, Navi Mumbai\nMaharashtra 400703',
      advancePct: 40,
      notes: '1. 40% advance on order confirmation for MNRE portal registration & dispatch.\n2. 50% on material delivery at site.\n3. 10% after net-meter commissioning. 25-year panel performance warranty.',
      items: [
        { name: '5 kW On-Grid Bifacial Solar Rooftop System', details: 'Tier-1 Mono PERC panels, 5 kW inverter, GI mounting, DC/AC cabling & earthing', hsn: '854143', qty: 1, unit: 'Set', rate: 295000, discountPct: 0, gstRate: 12 },
        { name: 'Installation, Net Metering & Subsidy Documentation', details: 'DISCOM inspection coordination & PM Surya Ghar portal filing', hsn: '998739', qty: 1, unit: 'Project', rate: 30000, discountPct: 0, gstRate: 18 }
      ]
    },
    interiors: {
      label: 'Interior Designer',
      sellerName: 'Aakaar Living Interiors',
      sellerUpi: 'aakaarliving@okicici',
      accent: '#9a3412',
      clientName: 'Mr. & Mrs. Kulkarni (2BHK Flat 1104)',
      clientState: '27',
      clientAddress: 'Lodha Park, Worli\nMumbai, Maharashtra 400018',
      advancePct: 50,
      notes: '1. 50% advance to freeze 3D designs & factory plywood order.\n2. 35% upon carcass dispatch to site.\n3. 15% before final handover & hardware sign-off.',
      items: [
        { name: 'Modular Kitchen (BWP Ply + Acrylic Finish)', details: 'Hettich soft-close channels, quartz countertop provision & tall unit', hsn: '940340', qty: 1, unit: 'Set', rate: 285000, discountPct: 5, gstRate: 18 },
        { name: 'Master & Guest Wardrobe Package (Floor-to-Ceiling)', details: 'HDHMR core, laminate finish, internal drawers & mirror loft', hsn: '940350', qty: 2, unit: 'Nos', rate: 95000, discountPct: 0, gstRate: 18 },
        { name: 'POP False Ceiling & Warm LED Cove Lighting', details: 'Living room & both bedrooms (approx. 520 sq.ft)', hsn: '995463', qty: 520, unit: 'Sq.ft', rate: 165, discountPct: 0, gstRate: 18 }
      ]
    },
    agency: {
      label: 'Digital / Web Agency',
      sellerName: 'Studio Kavach Digital',
      sellerUpi: 'studiokavach@okhdfcbank',
      accent: '#0f766e',
      clientName: 'Verma Solar Solutions LLP',
      clientState: '27',
      clientAddress: 'Plot 18, Baner Road, Pune\nMaharashtra 411045',
      advancePct: 50,
      notes: '1. 50% advance to kick off design & development.\n2. Balance 50% due prior to live deployment.\n3. Quotation valid for 14 days from issue date.',
      items: [
        { name: 'High-Converting Landing Page & Quote Calculator', details: 'Responsive design, lead form, WhatsApp integration & analytics', hsn: '998314', qty: 1, unit: 'Project', rate: 45000, discountPct: 0, gstRate: 18 },
        { name: 'Meta Ads Setup & Creative Pack (5 Statics + 2 Reels)', details: 'Pixel setup, campaign structure & local targeting', hsn: '998361', qty: 1, unit: 'Lot', rate: 20000, discountPct: 10, gstRate: 18 }
      ]
    },
    wedding: {
      label: 'Wedding Photographer',
      sellerName: 'FrameStory Weddings',
      sellerUpi: 'framestory@ybl',
      accent: '#1e3a5f',
      clientName: 'Riya & Kabir Wedding Celebrations',
      clientState: '07',
      clientAddress: 'The Grand Venue, Aerocity\nNew Delhi 110037',
      advancePct: 50,
      notes: '1. 50% booking retainer blocks your wedding dates exclusively.\n2. 40% due 7 days before the event.\n3. 10% on delivery of edited gallery & cinema film. Travel outside Delhi NCR billed at actuals.',
      items: [
        { name: '2-Day Candid Photography & Traditional Coverage', details: '2 candid + 2 traditional photographers + drone coverage for Baraat', hsn: '998383', qty: 1, unit: 'Project', rate: 95000, discountPct: 0, gstRate: 18 },
        { name: 'Cinematic Wedding Film & 3-Min Teaser Reel', details: '4K highlight film, drone shots, licensed soundtrack & color grading', hsn: '998383', qty: 1, unit: 'Project', rate: 55000, discountPct: 0, gstRate: 18 },
        { name: 'Luxury Lay-Flat Photo Album (40 Sheets)', details: 'Italian leatherette cover with matching keepsake box', hsn: '491191', qty: 1, unit: 'Nos', rate: 22000, discountPct: 0, gstRate: 12 }
      ]
    },
    clinic: {
      label: 'Dental / Wellness Clinic',
      sellerName: 'Aura Smile Dental Studio',
      sellerUpi: 'aurasmile@okaxis',
      accent: '#1d4ed8',
      clientName: 'Ananya Mehta',
      clientState: '29',
      clientAddress: 'Indiranagar 100 Feet Road\nBengaluru, Karnataka 560038',
      advancePct: 50,
      notes: '1. 50% advance locks lab fabrication & chair slot.\n2. Balance due at final placement visit.\n3. Includes 2 complimentary post-care review visits.',
      items: [
        { name: 'Digital Smile Design & 3D Intraoral Scan', details: 'Full-arch digital mock-up & shade assessment', hsn: '999312', qty: 1, unit: 'Nos', rate: 6500, discountPct: 0, gstRate: 0 },
        { name: 'E-max Ceramic Veneers (Upper Arch - 6 Units)', details: 'Custom shade-matched Swiss porcelain with 5-year lab warranty', hsn: '999312', qty: 6, unit: 'Nos', rate: 11500, discountPct: 0, gstRate: 0 }
      ]
    }
  };

  function applyNichePreset(key, silent = false) {
    const preset = NICHE_PRESETS[key];
    if (!preset) return;
    profile.name = preset.sellerName;
    profile.upi = preset.sellerUpi;
    profile.accent = preset.accent;
    profile.state = preset.clientState;
    profile.email = `hello@${preset.sellerName.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 18)}.in`;
    profile.address = preset.clientAddress.split('\n')[1] || preset.clientAddress;
    saveJson(STORAGE_KEY_PROFILE, profile);
    applyBrandChrome();

    const doc = {
      id: `doc-${Date.now()}`,
      type: 'Quotation',
      number: nextDocNumber('Quotation', docs),
      status: 'Sent',
      issueDate: todayISO(),
      dueDate: todayISO(14),
      taxMode: key === 'clinic' ? 'nongst' : 'gst',
      advancePct: preset.advancePct,
      roundOff: true,
      template: 'modern',
      clientName: preset.clientName,
      clientPhone: '+91 98200 11223',
      clientEmail: '',
      clientGstin: '',
      clientState: preset.clientState,
      clientAddress: preset.clientAddress,
      notes: preset.notes,
      items: preset.items.map((it, idx) => ({ id: `it-${Date.now()}-${idx}`, ...it }))
    };
    docs.unshift(doc);
    currentDoc = doc;
    saveJson(STORAGE_KEY_DOCS, docs);
    updateBadgeCount();
    syncFormFromCurrentDoc();
    if (!silent) showToast(`Loaded ${preset.label} demo quote!`);
  }

  function wireNichePresetSelect() {
    const sel = $('nichePresetSelect');
    if (!sel) return;
    sel.addEventListener('change', () => {
      if (!sel.value) return;
      applyNichePreset(sel.value);
      sel.value = '';
    });
  }

  // ---- Init ----
  function init() {
    populateStateSelect($('clientState'));
    populateStateSelect($('bizState'));
    applyBrandChrome();
    updateBadgeCount();
    wireBuilderInputs();
    wireLedger();
    wireWhatsapp();
    wireSettings();
    wireNichePresetSelect();

    const params = new URLSearchParams(window.location.search);
    const presetKey = params.get('preset');
    if (presetKey && NICHE_PRESETS[presetKey]) {
      applyNichePreset(presetKey, true);
      showToast(`Loaded ${NICHE_PRESETS[presetKey].label} preset — customize in Business Profile!`);
    } else {
      syncFormFromCurrentDoc();
    }
  }

  init();
})();
