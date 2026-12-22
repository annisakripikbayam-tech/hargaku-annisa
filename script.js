let ingredients = JSON.parse(localStorage.getItem('kba_ingredients_single')) || [];
let historyData = JSON.parse(localStorage.getItem('kba_history_single')) || [];
let currentMode = localStorage.getItem('kba_mode_single') || 'quick';

const landingPage = document.getElementById('landingPage');
const dashboardPage = document.getElementById('dashboardPage');
const landingNavLinks = document.getElementById('landingNavLinks');
const navHome = document.getElementById('navHome');
const navDashboard = document.getElementById('navDashboard');
const goHomeBtn = document.getElementById('goHomeBtn');
const startBtn = document.getElementById('startBtn');
const startBtnBottom = document.getElementById('startBtnBottom');

const tabQuick = document.getElementById('tabQuick');
const tabDetail = document.getElementById('tabDetail');
const quickModePanel = document.getElementById('quickModePanel');
const detailModePanel = document.getElementById('detailModePanel');
const quickTotalModalInput = document.getElementById('quickTotalModal');

const loadExcelBtn = document.getElementById('loadExcelBtn');
const excelFileInput = document.getElementById('excelFileInput');

const form = document.getElementById('ingredientForm');
const editIndexInput = document.getElementById('editIndex');
const ingNameInput = document.getElementById('ingName');
const ingQtyInput = document.getElementById('ingQty');
const ingUnitInput = document.getElementById('ingUnit');
const ingCostInput = document.getElementById('ingCost');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');

const ingredientsBody = document.getElementById('ingredientsBody');
const itemCountBadge = document.getElementById('itemCountBadge');
const laborInput = document.getElementById('laborCost');
const overheadInput = document.getElementById('overheadCost');
const totalGramInput = document.getElementById('totalGram');
const gramPerPackInput = document.getElementById('gramPerPack');
const yieldInput = document.getElementById('yieldPcs');
const roundInput = document.getElementById('roundTo');
const marginRange = document.getElementById('marginRange');
const marginLabel = document.getElementById('marginLabel');
const resellerMarginInput = document.getElementById('resellerMargin');

const shopeeAdminInput = document.getElementById('shopeeAdmin');
const shopeeServiceInput = document.getElementById('shopeeService');
const shopeeProcessInput = document.getElementById('shopeeProcess');
const shopeePromoInput = document.getElementById('shopeePromo');

const tiktokAdminInput = document.getElementById('tiktokAdmin');
const tiktokServiceInput = document.getElementById('tiktokService');
const tiktokProcessInput = document.getElementById('tiktokProcess');
const tiktokPromoInput = document.getElementById('tiktokPromo');

const historyList = document.getElementById('historyList');
const toast = document.getElementById('toast');

function syncYieldFromGram() {
  const totalGram = Number(totalGramInput?.value) || 0;
  const gramPerPack = Number(gramPerPackInput?.value) || 0;
  if (totalGram > 0 && gramPerPack > 0 && yieldInput) {
    yieldInput.value = Math.max(1, Math.floor(totalGram / gramPerPack));
  }
}

[totalGramInput, gramPerPackInput].filter(Boolean).forEach((el) => {
  el.addEventListener('input', () => {
    syncYieldFromGram();
    saveSettings();
    calculate();
  });
});

function setMode(mode) {
  currentMode = mode === 'detail' ? 'detail' : 'quick';
  localStorage.setItem('kba_mode_single', currentMode);
  if (currentMode === 'quick') {
    tabQuick.classList.add('active');
    tabDetail.classList.remove('active');
    quickModePanel.style.display = 'block';
    detailModePanel.style.display = 'none';
  } else {
    tabQuick.classList.remove('active');
    tabDetail.classList.add('active');
    quickModePanel.style.display = 'none';
    detailModePanel.style.display = 'block';
  }
  calculate();
}

tabQuick.addEventListener('click', () => setMode('quick'));
tabDetail.addEventListener('click', () => setMode('detail'));

function showPage(page) {
  if (page === 'home') {
    landingPage.style.display = 'block';
    dashboardPage.style.display = 'none';
    landingNavLinks.style.display = '';
    navHome.classList.add('active');
    navDashboard.classList.remove('active');
  } else {
    landingPage.style.display = 'none';
    dashboardPage.style.display = 'block';
    landingNavLinks.style.display = 'none';
    navHome.classList.remove('active');
    navDashboard.classList.add('active');
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

navHome.addEventListener('click', () => showPage('home'));
goHomeBtn.addEventListener('click', () => showPage('home'));
navDashboard.addEventListener('click', () => showPage('dashboard'));
startBtn.addEventListener('click', () => showPage('dashboard'));
startBtnBottom.addEventListener('click', () => showPage('dashboard'));

loadExcelBtn.addEventListener('click', () => {
  excelFileInput.value = '';
  excelFileInput.click();
});

function parseExcelNumber(value) {
  if (typeof value === 'number' && !isNaN(value)) return value;
  if (value === null || value === undefined) return NaN;
  const str = String(value).trim();
  if (!str) return NaN;
  if (/^\d{1,4}[-/][a-zA-Z0-9]{1,3}[-/]\d{2,4}$/.test(str)) return NaN;

  let cleaned = str.replace(/[Rp\s]/gi, '');
  if (cleaned.includes('.') && cleaned.includes(',')) {
    cleaned = cleaned.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(cleaned)) {
    cleaned = cleaned.replace(/\./g, '');
  } else if (/^\d{1,3}(,\d{3})+$/.test(cleaned)) {
    cleaned = cleaned.replace(/,/g, '');
  } else {
    cleaned = cleaned.replace(/[^\d.-]/g, '');
  }

  const num = Number(cleaned);
  return isNaN(num) ? NaN : num;
}

excelFileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  if (typeof XLSX === 'undefined') {
    showToast('Library Excel belum termuat. Cek koneksi internet lalu refresh.');
    return;
  }

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const data = new Uint8Array(event.target.result);
      const workbook = XLSX.read(data, { type: 'array' });

      const imported = [];
      let foundLabor = 0;
      let foundOverhead = 0;
      const seenKeys = new Set();

      const ignoreWords = [
        'total', 'jumlah', 'subtotal', 'saldo', 'ringkasan',
        'tanggal', 'periode', 'laba', 'rugi', 'neraca', 'akun'
      ];

      workbook.SheetNames.forEach((sheetName) => {
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

        rows.forEach((row) => {
          if (!Array.isArray(row)) return;

          for (let i = 0; i < row.length - 1; i++) {
            const rawName = String(row[i] ?? '').trim();
            if (!rawName || rawName.length < 2) continue;
            if (!isNaN(Number(rawName.replace(/[.,\s]/g, '')))) continue;

            const lower = rawName.toLowerCase();
            if (ignoreWords.some((w) => lower.includes(w))) continue;

            const numVal = parseExcelNumber(row[i + 1]);
            if (isNaN(numVal) || numVal < 100) continue;

            const uniqueKey = `${lower}-${numVal}`;
            if (seenKeys.has(uniqueKey)) continue;
            seenKeys.add(uniqueKey);

            if (lower.includes('tenaga kerja') || lower.includes('upah') || lower.includes('gaji')) {
              foundLabor += numVal;
            } else if (lower.includes('gas') || lower.includes('listrik') || lower.includes('air')) {
              foundOverhead += numVal;
            } else {
              imported.push({
                name: rawName,
                qty: 1,
                unit: 'paket',
                cost: Math.round(numVal)
              });
            }
            break;
          }
        });
      });

      if (imported.length === 0 && foundLabor === 0 && foundOverhead === 0) {
        showToast('Tidak ada data nama bahan & harga yang terbaca di file ini.');
        return;
      }

      ingredients = imported;
      if (foundLabor > 0 && laborInput) laborInput.value = Math.round(foundLabor);
      if (foundOverhead > 0 && overheadInput) overheadInput.value = Math.round(foundOverhead);
      if (yieldInput && Number(yieldInput.value) <= 1) yieldInput.value = 50;

      saveState();
      saveSettings();
      renderIngredients();
      setMode('detail');
      showToast(`Berhasil impor ${imported.length} item dari ${file.name}!`);
    } catch (err) {
      console.error('Excel import error:', err);
      showToast('Error impor: ' + (err.message || 'Pastikan format .xlsx, .xls, atau .csv.'));
    }
  };
  reader.readAsArrayBuffer(file);
});

function formatRp(num) {
  return 'Rp ' + Math.round(num).toLocaleString('id-ID');
}

function roundUp(num, step) {
  if (num <= 0) return 0;
  return Math.ceil(num / step) * step;
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}

function saveState() {
  localStorage.setItem('kba_ingredients_single', JSON.stringify(ingredients));
}

function saveSettings() {
  const settings = {
    quickTotalModal: quickTotalModalInput?.value ?? '350000',
    totalGram: totalGramInput?.value ?? '5000',
    gramPerPack: gramPerPackInput?.value ?? '100',
    labor: laborInput?.value ?? '0',
    overhead: overheadInput?.value ?? '0',
    yieldPcs: yieldInput?.value ?? '50',
    roundTo: roundInput?.value ?? '500',
    marginRange: marginRange?.value ?? '40',
    resellerMargin: resellerMarginInput?.value ?? '20',
    shopeeAdmin: shopeeAdminInput?.value ?? '2000',
    shopeeService: shopeeServiceInput?.value ?? '2500',
    shopeeProcess: shopeeProcessInput?.value ?? '1250',
    shopeePromo: shopeePromoInput?.value ?? '4250',
    tiktokAdmin: tiktokAdminInput?.value ?? '2000',
    tiktokService: tiktokServiceInput?.value ?? '2500',
    tiktokProcess: tiktokProcessInput?.value ?? '1250',
    tiktokPromo: tiktokPromoInput?.value ?? '4250'
  };
  localStorage.setItem('kba_settings_single', JSON.stringify(settings));
}

function loadSettings() {
  const saved = JSON.parse(localStorage.getItem('kba_settings_single'));
  if (!saved) {
    if (quickTotalModalInput) quickTotalModalInput.value = 350000;
    if (totalGramInput) totalGramInput.value = 5000;
    if (gramPerPackInput) gramPerPackInput.value = 100;
    if (yieldInput) yieldInput.value = 50;
    return;
  }
  if (saved.quickTotalModal !== undefined && quickTotalModalInput) quickTotalModalInput.value = saved.quickTotalModal;
  if (saved.totalGram !== undefined && totalGramInput) totalGramInput.value = saved.totalGram;
  if (saved.gramPerPack !== undefined && gramPerPackInput) gramPerPackInput.value = saved.gramPerPack;
  if (saved.labor !== undefined && laborInput) laborInput.value = saved.labor;
  if (saved.overhead !== undefined && overheadInput) overheadInput.value = saved.overhead;
  if (yieldInput) {
    yieldInput.value = (saved.yieldPcs !== undefined && Number(saved.yieldPcs) > 0) ? saved.yieldPcs : 50;
  }
  if (saved.roundTo !== undefined && roundInput) roundInput.value = saved.roundTo;
  if (saved.marginRange !== undefined && marginRange) marginRange.value = saved.marginRange;
  if (saved.resellerMargin !== undefined && resellerMarginInput) resellerMarginInput.value = saved.resellerMargin;

  if (saved.shopeeAdmin !== undefined && shopeeAdminInput) shopeeAdminInput.value = saved.shopeeAdmin;
  if (saved.shopeeService !== undefined && shopeeServiceInput) shopeeServiceInput.value = saved.shopeeService;
  if (saved.shopeeProcess !== undefined && shopeeProcessInput) shopeeProcessInput.value = saved.shopeeProcess;
  if (saved.shopeePromo !== undefined && shopeePromoInput) shopeePromoInput.value = saved.shopeePromo;

  if (saved.tiktokAdmin !== undefined && tiktokAdminInput) tiktokAdminInput.value = saved.tiktokAdmin;
  if (saved.tiktokService !== undefined && tiktokServiceInput) tiktokServiceInput.value = saved.tiktokService;
  if (saved.tiktokProcess !== undefined && tiktokProcessInput) tiktokProcessInput.value = saved.tiktokProcess;
  if (saved.tiktokPromo !== undefined && tiktokPromoInput) tiktokPromoInput.value = saved.tiktokPromo;
}

function resetForm() {
  form.reset();
  ingQtyInput.value = 1;
  editIndexInput.value = -1;
  submitBtn.textContent = '+ Tambah';
  cancelEditBtn.style.display = 'none';
}

function renderIngredients() {
  itemCountBadge.textContent = `${ingredients.length} item`;

  if (ingredients.length === 0) {
    ingredientsBody.innerHTML = '<tr><td colspan="4" class="empty-state">Belum ada bahan. Ketik di form atas atau klik "Impor Excel / CSV".</td></tr>';
    return;
  }

  ingredientsBody.innerHTML = ingredients.map((item, idx) => `
    <tr>
      <td><strong>${item.name}</strong></td>
      <td>${item.qty} ${item.unit}</td>
      <td>${formatRp(item.cost)}</td>
      <td style="text-align:right; white-space:nowrap;">
        <button type="button" class="btn btn-sm btn-edit" onclick="editItem(${idx})">Edit</button>
        <button type="button" class="btn btn-sm btn-danger" onclick="deleteItem(${idx})">Hapus</button>
      </td>
    </tr>
  `).join('');
}

window.editItem = function(idx) {
  const item = ingredients[idx];
  editIndexInput.value = idx;
  ingNameInput.value = item.name;
  ingQtyInput.value = item.qty;
  ingUnitInput.value = item.unit;
  ingCostInput.value = item.cost;
  submitBtn.textContent = 'Simpan';
  cancelEditBtn.style.display = 'inline-flex';
  ingNameInput.focus();
};

window.deleteItem = function(idx) {
  ingredients.splice(idx, 1);
  saveState();
  renderIngredients();
  calculate();
  showToast('Bahan dihapus.');
};

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const newItem = {
    name: ingNameInput.value.trim(),
    qty: Number(ingQtyInput.value) || 1,
    unit: ingUnitInput.value,
    cost: Number(ingCostInput.value) || 0
  };

  const editIdx = Number(editIndexInput.value);
  if (editIdx >= 0) {
    ingredients[editIdx] = newItem;
    showToast('Perubahan disimpan!');
  } else {
    ingredients.push(newItem);
    showToast('Bahan ditambahkan!');
  }

  saveState();
  resetForm();
  renderIngredients();
  calculate();
});

cancelEditBtn.addEventListener('click', resetForm);

function calculate() {
  const totalIngredients = ingredients.reduce((sum, item) => sum + (Number(item.cost) || 0), 0);
  const labor = Number(laborInput?.value) || 0;
  const overhead = Number(overheadInput?.value) || 0;
  const quickTotal = Math.max(0, Number(quickTotalModalInput?.value) || 0);
  const yieldPcs = Number(yieldInput?.value) || 0;
  const roundStep = Math.max(1, Number(roundInput?.value) || 500);

  const directMargin = Number(marginRange?.value) || 0;
  const resellerMargin = Number(resellerMarginInput?.value) || 0;

  const shopeeAdmin = Math.max(0, Number(shopeeAdminInput?.value) || 0);
  const shopeeService = Math.max(0, Number(shopeeServiceInput?.value) || 0);
  const shopeeProcess = Math.max(0, Number(shopeeProcessInput?.value) || 0);
  const shopeePromo = Math.max(0, Number(shopeePromoInput?.value) || 0);
  const shopeeTotalExtra = shopeeAdmin + shopeeService + shopeeProcess + shopeePromo;

  const tiktokAdmin = Math.max(0, Number(tiktokAdminInput?.value) || 0);
  const tiktokService = Math.max(0, Number(tiktokServiceInput?.value) || 0);
  const tiktokProcess = Math.max(0, Number(tiktokProcessInput?.value) || 0);
  const tiktokPromo = Math.max(0, Number(tiktokPromoInput?.value) || 0);
  const tiktokTotalExtra = tiktokAdmin + tiktokService + tiktokProcess + tiktokPromo;

  if (marginLabel) marginLabel.textContent = `${directMargin}%`;
  const shopeeExtraEl = document.getElementById('shopeeExtraTotal');
  const tiktokExtraEl = document.getElementById('tiktokExtraTotal');
  if (shopeeExtraEl) shopeeExtraEl.textContent = `+ ${formatRp(shopeeTotalExtra)}`;
  if (tiktokExtraEl) tiktokExtraEl.textContent = `+ ${formatRp(tiktokTotalExtra)}`;

  const totalModal = currentMode === 'quick' ? quickTotal : (totalIngredients + labor + overhead);
  document.getElementById('totalIngredients').textContent = formatRp(totalIngredients);
  document.getElementById('totalModalText').textContent = formatRp(totalModal);

  const modalPerPackEl = document.getElementById('modalPerPackText');
  const profitPerPackEl = document.getElementById('profitPerPackText');
  const totalProfitEl = document.getElementById('totalProfitText');

  if (totalModal <= 0 || yieldPcs <= 0) {
    document.getElementById('hppPerUnit').textContent = 'Rp 0';
    document.getElementById('bepUnits').textContent = '0 bks';
    document.getElementById('priceDirect').textContent = 'Rp 0';
    document.getElementById('profitDirect').textContent = 'Isi modal & hasil jadi dulu';
    document.getElementById('priceReseller').textContent = 'Rp 0';
    document.getElementById('profitReseller').textContent = 'Untung: Rp 0 / bks';
    document.getElementById('priceShopee').textContent = 'Rp 0';
    document.getElementById('noteShopee').textContent = `Tambahan biaya: ${formatRp(shopeeTotalExtra)}`;
    document.getElementById('priceTiktok').textContent = 'Rp 0';
    document.getElementById('noteTiktok').textContent = `Tambahan biaya: ${formatRp(tiktokTotalExtra)}`;
    if (modalPerPackEl) modalPerPackEl.textContent = 'Rp 0';
    if (profitPerPackEl) profitPerPackEl.textContent = 'Rp 0';
    if (totalProfitEl) totalProfitEl.textContent = 'Rp 0';
    return { totalModal: 0 };
  }

  const hppPerUnit = totalModal / yieldPcs;
  const rawDirect = hppPerUnit * (1 + directMargin / 100);
  const priceDirect = roundUp(rawDirect, roundStep);
  const profitDirect = priceDirect - hppPerUnit;

  const priceReseller = roundUp(hppPerUnit * (1 + resellerMargin / 100), roundStep);
  const profitReseller = priceReseller - hppPerUnit;

  const priceShopee = roundUp(priceDirect + shopeeTotalExtra, roundStep);
  const priceTiktok = roundUp(priceDirect + tiktokTotalExtra, roundStep);
  const bepUnits = priceDirect > 0 ? Math.ceil(totalModal / priceDirect) : 0;

  const totalGram = Number(totalGramInput?.value) || 0;
  const gramPerPack = Number(gramPerPackInput?.value) || 0;
  const totalProfit = profitDirect * yieldPcs;

  document.getElementById('hppPerUnit').textContent = formatRp(hppPerUnit);
  document.getElementById('bepUnits').textContent = `${bepUnits} bks`;

  if (modalPerPackEl) modalPerPackEl.textContent = formatRp(hppPerUnit);
  if (profitPerPackEl) profitPerPackEl.textContent = formatRp(profitDirect);
  if (totalProfitEl) totalProfitEl.textContent = formatRp(totalProfit);

  document.getElementById('priceDirect').textContent = formatRp(priceDirect);
  document.getElementById('profitDirect').textContent = `Untung bersih: ${formatRp(profitDirect)} / bks`;

  document.getElementById('priceReseller').textContent = formatRp(priceReseller);
  document.getElementById('profitReseller').textContent = `Untung: ${formatRp(profitReseller)} / bks`;

  document.getElementById('priceShopee').textContent = formatRp(priceShopee);
  document.getElementById('noteShopee').textContent = `Termasuk biaya +${formatRp(shopeeTotalExtra)}`;

  document.getElementById('priceTiktok').textContent = formatRp(priceTiktok);
  document.getElementById('noteTiktok').textContent = `Termasuk biaya +${formatRp(tiktokTotalExtra)}`;

  return {
    totalModal,
    mode: currentMode,
    totalGram,
    gramPerPack,
    totalProfit,
    hppPerUnit,
    yieldPcs,
    priceDirect,
    priceReseller,
    priceShopee,
    priceTiktok,
    shopeeAdmin,
    shopeeService,
    shopeeProcess,
    shopeePromo,
    shopeeTotalExtra,
    tiktokAdmin,
    tiktokService,
    tiktokProcess,
    tiktokPromo,
    tiktokTotalExtra,
    profitDirect,
    bepUnits
  };
}

function renderHistory() {
  if (historyData.length === 0) {
    historyList.innerHTML = '<div class="empty-state">Belum ada catatan tersimpan.</div>';
    return;
  }

  historyList.innerHTML = historyData.map((h) => `
    <div class="history-item">
      <div>
        <strong>WA ${formatRp(h.priceDirect)}</strong> | Shopee ${formatRp(h.priceShopee)} | TikTok ${formatRp(h.priceTiktok)}
        <div class="history-meta">${h.date} • ${h.yieldPcs} bks • Total Untung ${formatRp(h.totalProfit || 0)}</div>
      </div>
    </div>
  `).join('');
}

const realtimeInputs = [
  quickTotalModalInput,
  laborInput,
  overheadInput,
  yieldInput,
  roundInput,
  marginRange,
  resellerMarginInput,
  shopeeAdminInput,
  shopeeServiceInput,
  shopeeProcessInput,
  shopeePromoInput,
  tiktokAdminInput,
  tiktokServiceInput,
  tiktokProcessInput,
  tiktokPromoInput
].filter(Boolean);

realtimeInputs.forEach((el) => {
  el.addEventListener('input', () => {
    saveSettings();
    calculate();
  });
  el.addEventListener('change', () => {
    saveSettings();
    calculate();
  });
});

document.getElementById('saveHistoryBtn').addEventListener('click', () => {
  const res = calculate();
  if (res.totalModal <= 0) {
    showToast('Masukkan total modal & hasil jadi dulu.');
    return;
  }
  historyData.unshift({
    ...res,
    date: new Date().toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })
  });
  localStorage.setItem('kba_history_single', JSON.stringify(historyData));
  renderHistory();
  showToast('Catatan harga tersimpan!');
});

document.getElementById('clearHistoryBtn').addEventListener('click', () => {
  historyData = [];
  localStorage.removeItem('kba_history_single');
  renderHistory();
  showToast('Semua catatan dihapus.');
});

document.getElementById('copyWaBtn').addEventListener('click', () => {
  const res = calculate();
  if (res.totalModal <= 0) {
    showToast('Belum ada data untuk disalin.');
    return;
  }
  const text =
    `*Daftar Harga Keripik Bayam Anisa*\n` +
    `• Modal Total (${res.yieldPcs} bks): ${formatRp(res.totalModal)}\n` +
    `• Modal / Bungkus (HPP): ${formatRp(res.hppPerUnit)}\n` +
    `• Untung / Bungkus: ${formatRp(res.profitDirect)}\n` +
    `• *Total Untung Bersih (1x Produksi): ${formatRp(res.totalProfit)}*\n\n` +
    `• *Harga Langsung (WA/Offline): ${formatRp(res.priceDirect)}*\n` +
    `• *Harga Reseller: ${formatRp(res.priceReseller)}*\n\n` +
    `*Shopee: ${formatRp(res.priceShopee)}* (+${formatRp(res.shopeeTotalExtra)})\n` +
    `  - Admin: ${formatRp(res.shopeeAdmin)}\n` +
    `  - Layanan/Ongkir XTRA: ${formatRp(res.shopeeService)}\n` +
    `  - Proses Pesanan: ${formatRp(res.shopeeProcess)}\n` +
    `  - Promo/Voucher: ${formatRp(res.shopeePromo)}\n\n` +
    `*TikTok Shop: ${formatRp(res.priceTiktok)}* (+${formatRp(res.tiktokTotalExtra)})\n` +
    `  - Admin: ${formatRp(res.tiktokAdmin)}\n` +
    `  - Layanan/Ongkir XTRA: ${formatRp(res.tiktokService)}\n` +
    `  - Proses Pesanan: ${formatRp(res.tiktokProcess)}\n` +
    `  - Promo/Voucher: ${formatRp(res.tiktokPromo)}\n\n` +
    `• Balik Modal (Offline): ${res.bepUnits} bungkus`;

  navigator.clipboard.writeText(text).then(() => {
    showToast('Daftar harga disalin untuk WhatsApp!');
  });
});

document.getElementById('exportExcelBtn')?.addEventListener('click', () => {
  const res = calculate();
  if (res.totalModal <= 0) {
    showToast('Belum ada data untuk diekspor ke Excel.');
    return;
  }

  if (typeof XLSX === 'undefined') {
    showToast('Library Excel belum termuat. Cek koneksi internet.');
    return;
  }

  const wb = XLSX.utils.book_new();

  const summaryRows = [
    ['Laporan HPP & Harga Jual - Keripik Bayam Anisa'],
    ['Tanggal', new Date().toLocaleString('id-ID')],
    ['Mode Perhitungan', res.mode === 'quick' ? 'Mode Cepat (Total per Produksi)' : 'Mode Rinci (Daftar Bahan)'],
    [],
    ['RINGKASAN PRODUKSI & HPP', 'NILAI'],
    ['Modal Total Produksi', res.totalModal],
    ['Total Hasil Matang (gram)', res.totalGram],
    ['Berat per Bungkus (gram)', res.gramPerPack],
    ['Hasil Jadi (Bungkus / Pcs)', res.yieldPcs],
    ['Modal / Bungkus (HPP)', Math.round(res.hppPerUnit)],
    ['Untung / Bungkus', Math.round(res.profitDirect)],
    ['Total Untung Bersih (1x Produksi)', Math.round(res.totalProfit)],
    ['Balik Modal (Offline)', `${res.bepUnits} bks`],
    [],
    ['HARGA JUAL PER CHANNEL', 'HARGA / BKS'],
    ['Harga Langsung (WA / Offline)', res.priceDirect],
    ['Harga Reseller', res.priceReseller],
    ['Harga Shopee', res.priceShopee],
    ['Harga TikTok Shop', res.priceTiktok],
    [],
    ['RINCIAN BIAYA MARKETPLACE', 'SHOPEE (Rp)', 'TIKTOK SHOP (Rp)'],
    ['Biaya Admin', res.shopeeAdmin, res.tiktokAdmin],
    ['Layanan / Ongkir XTRA', res.shopeeService, res.tiktokService],
    ['Proses Pesanan', res.shopeeProcess, res.tiktokProcess],
    ['Promo / Voucher Toko', res.shopeePromo, res.tiktokPromo],
    ['Total Tambahan Biaya', res.shopeeTotalExtra, res.tiktokTotalExtra]
  ];

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = [{ wch: 34 }, { wch: 24 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan Harga');

  if (ingredients.length > 0 && res.mode === 'detail') {
    const bahanRows = [
      ['No', 'Nama Bahan / Kemasan', 'Jumlah', 'Satuan', 'Total Biaya (Rp)'],
      ...ingredients.map((item, idx) => [
        idx + 1,
        item.name,
        Number(item.qty) || 1,
        item.unit,
        Number(item.cost) || 0
      ])
    ];
    const wsBahan = XLSX.utils.aoa_to_sheet(bahanRows);
    wsBahan['!cols'] = [{ wch: 6 }, { wch: 28 }, { wch: 10 }, { wch: 12 }, { wch: 18 }];
    XLSX.utils.book_append_sheet(wb, wsBahan, 'Daftar Bahan');
  }

  const dateTag = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `HPP-Keripik-Bayam-${dateTag}.xlsx`);
  showToast('File Excel berhasil diunduh!');
});

document.getElementById('exportPdfBtn')?.addEventListener('click', () => {
  const res = calculate();
  if (res.totalModal <= 0) {
    showToast('Belum ada data untuk diekspor ke PDF.');
    return;
  }

  if (!window.jspdf || !window.jspdf.jsPDF) {
    showToast('Library PDF belum termuat. Cek koneksi internet.');
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const dateStr = new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

  doc.setFontSize(16);
  doc.setTextColor(29, 78, 216);
  doc.text('Keripik Bayam Anisa', 14, 18);

  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('Laporan Perhitungan HPP & Harga Jual', 14, 24);

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`Dicetak: ${dateStr} • ${res.mode === 'quick' ? 'Mode Cepat' : 'Mode Rinci'}`, 14, 30);

  doc.autoTable({
    startY: 36,
    head: [['Channel Penjualan', 'Harga / Bungkus', 'Keterangan']],
    body: [
      ['Harga Langsung (WA / Offline)', formatRp(res.priceDirect), `Untung bersih: ${formatRp(res.profitDirect)} / bks`],
      ['Harga Reseller', formatRp(res.priceReseller), `Modal / bks: ${formatRp(res.hppPerUnit)}`],
      ['Harga Shopee', formatRp(res.priceShopee), `Termasuk biaya +${formatRp(res.shopeeTotalExtra)}`],
      ['Harga TikTok Shop', formatRp(res.priceTiktok), `Termasuk biaya +${formatRp(res.tiktokTotalExtra)}`]
    ],
    headStyles: { fillColor: [29, 78, 216] },
    styles: { fontSize: 9.5, cellPadding: 3 }
  });

  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 8,
    head: [['Pos Biaya Marketplace', 'Shopee', 'TikTok Shop']],
    body: [
      ['Biaya Admin', formatRp(res.shopeeAdmin), formatRp(res.tiktokAdmin)],
      ['Layanan / Ongkir XTRA', formatRp(res.shopeeService), formatRp(res.tiktokService)],
      ['Proses Pesanan', formatRp(res.shopeeProcess), formatRp(res.tiktokProcess)],
      ['Promo / Voucher Toko', formatRp(res.shopeePromo), formatRp(res.tiktokPromo)],
      ['Total Tambahan Biaya', formatRp(res.shopeeTotalExtra), formatRp(res.tiktokTotalExtra)]
    ],
    headStyles: { fillColor: [15, 23, 42] },
    styles: { fontSize: 9, cellPadding: 2.8 }
  });

  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 8,
    head: [['Ringkasan Produksi', 'Nilai']],
    body: [
      ['Modal Total Sekali Produksi', formatRp(res.totalModal)],
      ['Total Hasil Matang', `${res.totalGram} gram`],
      ['Berat per Bungkus', `${res.gramPerPack} gram`],
      ['Hasil Jadi', `${res.yieldPcs} bungkus`],
      ['Modal / Bungkus (HPP)', formatRp(res.hppPerUnit)],
      ['Untung / Bungkus', formatRp(res.profitDirect)],
      ['Total Untung Bersih (1x Produksi)', formatRp(res.totalProfit)],
      ['Balik Modal (Offline)', `${res.bepUnits} bungkus`]
    ],
    headStyles: { fillColor: [5, 150, 105] },
    styles: { fontSize: 9, cellPadding: 2.8 }
  });

  if (res.mode === 'detail' && ingredients.length > 0) {
    doc.autoTable({
      startY: doc.lastAutoTable.finalY + 8,
      head: [['No', 'Nama Bahan / Kemasan', 'Qty', 'Total Biaya']],
      body: ingredients.map((item, idx) => [
        idx + 1,
        item.name,
        `${item.qty} ${item.unit}`,
        formatRp(item.cost)
      ]),
      headStyles: { fillColor: [30, 64, 175] },
      styles: { fontSize: 9, cellPadding: 2.8 }
    });
  }

  const dateTag = new Date().toISOString().slice(0, 10);
  doc.save(`HPP-Keripik-Bayam-${dateTag}.pdf`);
  showToast('File PDF berhasil diunduh!');
});

loadSettings();
renderIngredients();
setMode(currentMode);
renderHistory();
