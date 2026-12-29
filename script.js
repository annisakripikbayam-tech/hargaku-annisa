const SIZES = ['50', '65', '75', '100', '500', '1000', 'ball'];
const SIZE_LABEL = { '50': '50g', '65': '65g', '75': '75g', '100': '100g', '500': '500g', '1000': '1kg', 'ball': '1 ball' };
const SIZE_GRAMS = { '50': 50, '65': 65, '75': 75, '100': 100, '500': 500, '1000': 1000 };
const LOGO_SRC = './Logo%20Annisa%20Kripik%20Bayam.png';

const baseChannels = [
  'Offline / Warung',
  'WhatsApp',
  'Reseller',
  'Shopee',
  'TikTok Shop'
];

const defaultStores = [
  'Teh Diah Bojong Cilimus',
  'Amanda Cijoho',
  'Bu Sepuh Bojong Cilimus',
  'Oleh-Oleh Khas Kuningan Cijoho',
  'Jelita Oleh-Oleh',
  'Toko Oleh-Oleh dekat Pom Manislor / Sanqua Bandorasa',
  'Viar Jatirasa 165 Sindangagung',
  'Toko Oleh-Oleh & Snack KK',
  'Toko Nada Oleh-Oleh Khas Kuningan',
  'Pusat Oleh-Oleh & Tahu Susu Bu Sepuh',
  'Toko Oleh-Oleh Ibu Hj Oyoh',
  'Toko Oleh-Oleh Haji Syech Hassan',
  'Toko Oleh-Oleh Quatina',
  'Toko Oleh-Oleh Anisa',
  'Toko Oleh-Oleh BUMDES Unggul Rahayu',
  'Toko Berkah Oleh-Oleh Kuningan',
  'KERIS Bakery & Snack',
  'Oleh-Oleh Kharisma Bandorasa',
  'Neng Ghina Pusat Oleh-Oleh Cigugur Sukamulya'
];

const DEFAULT_MATERIALS = [
  'TEPUNG TAPIOKA',
  'TEPUNG BERAS',
  'MINYAK SUNCO',
  'BAWANG PUTIH',
  'GARAM',
  'PENYEDAP',
  'TELUR',
  'BAYAM',
  'GAS',
  'LISTRIK',
  'BUBUK CABE',
  'KEMASAN'
];

const ING_UNITS = ['gram', 'ons', 'kg', 'liter', 'pcs', 'ikat', 'bungkus'];

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

let prodLogs = readStorage('kba_v23_prod', []);
let partnerLogs = readStorage('kba_v23_partner', []);
let matLogs = readStorage('kba_v23_mat', []);
let cashLogs = readStorage('kba_v23_cash', []);
let salesLogs = readStorage('kba_v23_sales', []);
let calcHistory = readStorage('kba_v23_calchist', []);
let calcMode = localStorage.getItem('kba_v23_mode') || 'quick';
let ingredients = readStorage('kba_v26_ing', []);
let openingCashByMonth = readStorage('kba_v26_opening_cash', {});
let hppBySize = readStorage('kba_v26_hpp_size', {});
let cashPeriod = 'month'; // 'all' | 'day' | 'week' | 'month' | 'year'
let reportPeriod = 'month'; // 'week' | 'month' | 'year' | 'all'

function getLocalToday() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const today = getLocalToday();

['prodDate', 'partDate', 'cashDate', 'saleDate', 'matDate'].forEach((id) => {
  const el = document.getElementById(id);
  if (el) el.value = today;
});

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJsArg(str) {
  return String(str ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'");
}

function rp(n) {
  return 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID');
}

function roundUp(n, step) {
  return n <= 0 ? 0 : Math.ceil(n / step) * step;
}

let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

function loadLogoDataUrl(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const size = 256;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(img, 0, 0, size, size);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/* Navigasi Landing & App */
const landingPage = document.getElementById('landingPage');
const appPage = document.getElementById('appPage');
const landingActions = document.getElementById('landingActions');
const appDesktopNav = document.getElementById('appDesktopNav');
const appBottomNav = document.getElementById('appBottomNav');

function syncNavLayout() {
  if (!appPage || appPage.style.display === 'none') return;
  if (window.innerWidth >= 768) {
    appDesktopNav.style.display = 'flex';
    appBottomNav.style.display = 'none';
  } else {
    appDesktopNav.style.display = 'none';
    appBottomNav.style.display = 'grid';
  }
}

function showApp() {
  landingPage.style.display = 'none';
  appPage.style.display = 'block';
  landingActions.style.display = 'none';
  syncNavLayout();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showLanding() {
  landingPage.style.display = 'block';
  appPage.style.display = 'none';
  landingActions.style.display = 'flex';
  appDesktopNav.style.display = 'none';
  appBottomNav.style.display = 'none';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.addEventListener('resize', syncNavLayout);

document.getElementById('topOpenAppBtn')?.addEventListener('click', showApp);
document.getElementById('startAppBtn')?.addEventListener('click', showApp);
document.getElementById('goHomeBtn')?.addEventListener('click', showLanding);
document.getElementById('backToHomeBtn')?.addEventListener('click', showLanding);

function switchTab(tab) {
  document.querySelectorAll('.tab-view').forEach((v) => v.classList.remove('active'));
  document.querySelectorAll('.b-nav-btn, .d-nav-btn[data-tab]').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });
  const map = { calc: 'tabCalc', stock: 'tabStock', cash: 'tabCash', sales: 'tabSales', report: 'tabReport' };
  document.getElementById(map[tab])?.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('.b-nav-btn, .d-nav-btn[data-tab]').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

document.querySelectorAll('.sub-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.sub-tab').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const sub = btn.dataset.sub;
    document.querySelectorAll('.sub-panel').forEach((p) => p.classList.remove('active'));
    const map = { finished: 'subFinished', partner: 'subPartner', material: 'subMaterial' };
    document.getElementById(map[sub])?.classList.add('active');
  });
});

/* Modal */
function ensureProdHppField() {
  const form = document.getElementById('formProd');
  const pcsEl = document.getElementById('prodPcs');
  if (!form || !pcsEl || document.getElementById('prodHppInput')) return;

  const gridRow = pcsEl.closest('.form-grid-2') || pcsEl.parentElement;
  const wrap = document.createElement('div');
  wrap.className = 'field';
  wrap.style.marginTop = '10px';
  wrap.innerHTML = `
    <label for="prodHppInput">HPP / Pcs (Rp) — otomatis sesuai ukuran, bisa diubah</label>
    <input type="number" id="prodHppInput" min="0" inputmode="numeric" placeholder="0" />
  `;
  gridRow.insertAdjacentElement('afterend', wrap);

  document.getElementById('prodSize')?.addEventListener('change', syncProdHppInput);
}

function syncProdHppInput() {
  ensureProdHppField();
  const size = document.getElementById('prodSize')?.value || '100';
  const input = document.getElementById('prodHppInput');
  if (!input) return;
  const { hpp } = calc();
  input.value = getUnitHppForSize(size, hpp);
}

window.openModal = function(id) {
  document.getElementById(id)?.classList.add('open');
  if (id === 'modalProd') syncProdHppInput();
  if (id === 'modalCash') ensureCashDateSelectors();
};

window.closeModals = function() {
  document.querySelectorAll('.modal').forEach((m) => m.classList.remove('open'));
};

document.querySelectorAll('.modal').forEach((m) => {
  m.addEventListener('click', (e) => {
    if (e.target === m) closeModals();
  });
});

/* Bahan Rinci Kalkulator */
function getIngredientsTotal() {
  return ingredients.reduce((sum, item) => sum + (Number(item.cost) || 0), 0);
}

function saveIngredients() {
  localStorage.setItem('kba_v26_ing', JSON.stringify(ingredients));
}

function getDefaultUnit(name) {
  const low = (name || '').toLowerCase();
  if (low.includes('minyak')) return 'liter';
  if (low.includes('kemasan')) return 'pcs';
  if (low.includes('bayam')) return 'ikat';
  if (low.includes('telur')) return 'kg';
  return 'gram';
}

function getSelectableIngredients() {
  const names = [...DEFAULT_MATERIALS];
  matLogs.forEach((m) => {
    const clean = (m.name || '').trim();
    if (clean && !names.some((n) => n.toLowerCase() === clean.toLowerCase())) {
      names.push(clean);
    }
  });
  return names;
}

function renderIngredientPicker() {
  const modeDetail = document.getElementById('modeDetail');
  if (!modeDetail) return;

  let wrap = document.getElementById('ingPickerChips');
  if (!wrap) {
    const head = modeDetail.querySelector('.detail-head');
    if (!head) return;
    wrap = document.createElement('div');
    wrap.id = 'ingPickerChips';
    wrap.className = 'ing-picker-chips';
    head.insertAdjacentElement('afterend', wrap);
  }

  const active = new Set(ingredients.map((x) => (x.name || '').trim().toLowerCase()));
  const options = getSelectableIngredients();

  wrap.innerHTML = options.map((name) => {
    const selected = active.has(name.toLowerCase());
    return `
      <button
        type="button"
        class="btn ${selected ? 'btn-primary' : 'btn-outline'} btn-xs"
        onclick="toggleIngredient('${escapeJsArg(name)}')"
      >${selected ? '✓ ' : '+ '}${escapeHtml(name)}</button>
    `;
  }).join('');
}

window.toggleIngredient = function(name) {
  const idx = ingredients.findIndex((x) => (x.name || '').trim().toLowerCase() === name.toLowerCase());
  if (idx >= 0) {
    ingredients.splice(idx, 1);
  } else {
    ingredients.push({ name, cost: 0, unit: getDefaultUnit(name) });
  }
  saveIngredients();
  renderIngredients();
  calc();
  updateMaterialDropdown();
  renderMaterialQuickChips();
};

function renderIngredients() {
  const list = document.getElementById('ingList');
  if (!list) return;

  renderIngredientPicker();

  if (ingredients.length === 0) {
    list.innerHTML = '<div class="empty-msg">Klik bahan di atas untuk memunculkan baris, atau tekan <b>+ Bahan</b>.</div>';
    document.getElementById('ingTotalText').textContent = rp(0);
    return;
  }

  list.innerHTML = ingredients.map((item, i) => {
    const unit = item.unit || getDefaultUnit(item.name);
    const unitOpts = ING_UNITS.map(
      (u) => `<option value="${u}" ${u === unit ? 'selected' : ''}>${u}</option>`
    ).join('');

    return `
      <div class="ing-row">
        <input
          type="text"
          value="${escapeHtml(item.name || '')}"
          placeholder="Nama bahan"
          oninput="updateIng(${i}, 'name', this.value)"
        />
        <select aria-label="Satuan bahan" onchange="updateIng(${i}, 'unit', this.value)">${unitOpts}</select>
        <input
          type="number"
          min="0"
          inputmode="numeric"
          value="${item.cost ?? 0}"
          placeholder="Biaya Rp"
          oninput="updateIng(${i}, 'cost', this.value)"
        />
        <button type="button" class="ing-del" onclick="removeIng(${i})">✕</button>
      </div>
    `;
  }).join('');

  document.getElementById('ingTotalText').textContent = rp(getIngredientsTotal());
}

window.updateIng = function(i, field, val) {
  if (!ingredients[i]) return;
  if (field === 'cost') ingredients[i].cost = Math.max(0, Number(val) || 0);
  else if (field === 'unit') ingredients[i].unit = val;
  else ingredients[i].name = val;
  saveIngredients();
  document.getElementById('ingTotalText').textContent = rp(getIngredientsTotal());
  calc();
  updateMaterialDropdown();
  renderMaterialQuickChips();
  renderIngredientPicker();
};

window.removeIng = function(i) {
  ingredients.splice(i, 1);
  saveIngredients();
  renderIngredients();
  calc();
  updateMaterialDropdown();
  renderMaterialQuickChips();
};

document.getElementById('addIngBtn')?.addEventListener('click', () => {
  ingredients.push({ name: '', cost: 0, unit: 'gram' });
  saveIngredients();
  renderIngredients();
  calc();
});

/* Impor Excel Bahan */
const importIngBtn = document.getElementById('importIngBtn');
const ingExcelInput = document.getElementById('ingExcelInput');
importIngBtn?.addEventListener('click', () => {
  ingExcelInput.value = '';
  ingExcelInput.click();
});

function parseExcelNum(val) {
  if (typeof val === 'number' && !isNaN(val)) return val;
  if (val === null || val === undefined) return NaN;
  let str = String(val).trim().replace(/[Rp\s]/gi, '');
  if (!str) return NaN;
  if (str.includes('.') && str.includes(',')) str = str.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(str)) str = str.replace(/\./g, '');
  else if (/^\d{1,3}(,\d{3})+$/.test(str)) str = str.replace(/,/g, '');
  else str = str.replace(/[^\d.-]/g, '');
  const n = Number(str);
  return isNaN(n) ? NaN : n;
}

ingExcelInput?.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (typeof XLSX === 'undefined') { toast('Library Excel belum termuat.'); return; }
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const wb = XLSX.read(new Uint8Array(ev.target.result), { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
      const parsed = [];
      const skip = ['total', 'jumlah', 'subtotal', 'saldo', 'harga', 'biaya', 'bahan', 'nama'];
      rows.forEach((row) => {
        if (!Array.isArray(row)) return;
        for (let i = 0; i < row.length - 1; i++) {
          const name = String(row[i] ?? '').trim();
          if (!name || name.length < 2) continue;
          const low = name.toLowerCase();
          if (skip.some((w) => low === w || low.startsWith(w + ' '))) continue;
          const num = parseExcelNum(row[i + 1]);
          if (!isNaN(num) && num >= 100) {
            parsed.push({ name, cost: Math.round(num), unit: getDefaultUnit(name) });
            break;
          }
        }
      });
      if (parsed.length === 0) {
        toast('Tidak ada data bahan & biaya yang terbaca.');
        return;
      }
      ingredients = parsed;
      saveIngredients();
      renderIngredients();
      calc();
      updateMaterialDropdown();
      renderMaterialQuickChips();
      toast(`Berhasil impor ${parsed.length} bahan!`);
    } catch {
      toast('Gagal membaca file Excel/CSV.');
    }
  };
  reader.readAsArrayBuffer(file);
});

/* Mode Kalkulator */
function setCalcMode(mode) {
  calcMode = mode;
  localStorage.setItem('kba_v23_mode', mode);
  document.querySelectorAll('.mode-tab').forEach((b) => {
    b.classList.toggle('active', b.dataset.mode === mode);
  });
  document.getElementById('modeQuick')?.classList.toggle('active', mode === 'quick');
  document.getElementById('modeDetail')?.classList.toggle('active', mode === 'detail');
  calc();
}

document.querySelectorAll('.mode-tab').forEach((btn) => {
  btn.addEventListener('click', () => setCalcMode(btn.dataset.mode));
});

const quickModalEl = document.getElementById('quickModal');
const totalWeightEl = document.getElementById('totalWeight');
const totalWeightUnitEl = document.getElementById('totalWeightUnit');
const packSizeEl = document.getElementById('packSize');
const yieldPcsEl = document.getElementById('yieldPcs');
const packTypeEl = document.getElementById('packType');
const packCostEl = document.getElementById('packCost');
const manualWaPriceEl = document.getElementById('manualWaPrice');
const resellerMarginEl = document.getElementById('resellerMargin');
const roundToEl = document.getElementById('roundTo');

const shIds = ['shAdmin', 'shService', 'shProcess', 'shPromo'];
const ttIds = ['ttAdmin', 'ttService', 'ttProcess', 'ttPromo'];

function getShopeeFeePct() {
  return (Number(document.getElementById('shAdmin').value) || 0)
       + (Number(document.getElementById('shService').value) || 0)
       + (Number(document.getElementById('shPromo').value) || 0);
}
function getShopeeProcess() { return Number(document.getElementById('shProcess').value) || 0; }
function getTiktokFeePct() {
  return (Number(document.getElementById('ttAdmin').value) || 0)
       + (Number(document.getElementById('ttService').value) || 0)
       + (Number(document.getElementById('ttPromo').value) || 0);
}
function getTiktokProcess() { return Number(document.getElementById('ttProcess').value) || 0; }

function syncYield() {
  if (packSizeEl.value === 'ball') return;
  const totalGram = (Number(totalWeightEl.value) || 0) * (Number(totalWeightUnitEl.value) || 1);
  const s = Number(packSizeEl.value) || 0;
  if (totalGram > 0 && s > 0) {
    yieldPcsEl.value = Math.max(1, Math.floor(totalGram / s));
  }
}

packTypeEl.addEventListener('change', () => {
  packCostEl.value = packTypeEl.value === 'fullprint' ? 1500 : 500;
  calc();
});

[totalWeightEl, totalWeightUnitEl, packSizeEl].forEach((el) => {
  el.addEventListener('input', () => { syncYield(); calc(); });
  el.addEventListener('change', () => { syncYield(); calc(); });
});

[
  quickModalEl, yieldPcsEl, packCostEl, manualWaPriceEl, resellerMarginEl, roundToEl,
  ...shIds.map((id) => document.getElementById(id)),
  ...ttIds.map((id) => document.getElementById(id))
].forEach((el) => {
  el.addEventListener('input', calc);
  el.addEventListener('change', calc);
});

function syncHppBySizeFromCalc(baseSize, hppBase) {
  const baseGram = SIZE_GRAMS[baseSize];
  if (!baseGram || !hppBase) return;
  const pricePerGram = hppBase / baseGram;
  SIZES.forEach((s) => {
    if (s === 'ball') {
      if (hppBySize.ball == null) hppBySize.ball = Math.round(hppBase);
      return;
    }
    if (!hppBySize._manual || !hppBySize._manual[s]) {
      hppBySize[s] = Math.round(pricePerGram * SIZE_GRAMS[s]);
    }
  });
  localStorage.setItem('kba_v26_hpp_size', JSON.stringify(hppBySize));
}

function getUnitHppForSize(size, fallbackHpp) {
  if (hppBySize[size] != null) return Number(hppBySize[size]) || 0;
  const baseGram = SIZE_GRAMS[packSizeEl.value];
  const targetGram = SIZE_GRAMS[size];
  if (baseGram && targetGram) return Math.round((fallbackHpp / baseGram) * targetGram);
  return Math.round(fallbackHpp);
}

function calc() {
  const baseModal = calcMode === 'detail' ? getIngredientsTotal() : Math.max(0, Number(quickModalEl.value) || 0);
  const pcs = Math.max(1, Number(yieldPcsEl.value) || 1);
  const pCost = Math.max(0, Number(packCostEl.value) || 0);
  const totalModal = baseModal + (pCost * pcs);
  const hpp = totalModal / pcs;
  const resMargin = Number(resellerMarginEl.value) || 0;
  const step = Math.max(1, Number(roundToEl.value) || 500);
  const shPct = getShopeeFeePct();
  const shProc = getShopeeProcess();
  const ttPct = getTiktokFeePct();
  const ttProc = getTiktokProcess();

  const rawWaPrice = Math.max(0, Number(manualWaPriceEl.value) || 0);
  const pDirect = roundUp(rawWaPrice, step);
  const profitPack = pDirect - hpp;
  const totalProfit = profitPack * pcs;
  const margin = hpp > 0 ? Math.round(((pDirect - hpp) / hpp) * 100) : 0;
  const pReseller = roundUp(hpp * (1 + resMargin / 100), step);
  const pShopee = shPct >= 100 ? pDirect : roundUp((pDirect + shProc) / (1 - shPct / 100), step);
  const pTiktok = ttPct >= 100 ? pDirect : roundUp((pDirect + ttProc) / (1 - ttPct / 100), step);

  document.getElementById('shSumText').textContent = shPct.toFixed(1).replace(/\.0$/, '');
  document.getElementById('calcHpp').textContent = rp(hpp);
  document.getElementById('calcProfitPack').textContent = rp(profitPack);
  document.getElementById('calcTotalProfit').textContent = rp(totalProfit);
  document.getElementById('priceDirect').textContent = rp(pDirect);
  document.getElementById('priceReseller').textContent = rp(pReseller);
  document.getElementById('priceShopee').textContent = rp(pShopee);
  document.getElementById('priceTiktok').textContent = rp(pTiktok);

  document.getElementById('salePrice').value = pDirect;
  document.getElementById('saleCost').value = Math.round(hpp);
  document.getElementById('partPrice').value = pDirect;

  syncHppBySizeFromCalc(packSizeEl.value, hpp);

  const breakdownEl = document.getElementById('calcBreakdown');
  if (breakdownEl) {
    breakdownEl.innerHTML = `
      <div class="breakdown-row"><span>1. Modal Bahan</span><strong>${rp(baseModal)}</strong></div>
      <div class="breakdown-row"><span>2. Biaya Kemasan (${rp(pCost)} × ${pcs} pcs)</span><strong>${rp(pCost * pcs)}</strong></div>
      <div class="breakdown-row"><span>3. Total Modal Produksi</span><strong>${rp(totalModal)}</strong></div>
      <div class="breakdown-row"><span>4. HPP / Pcs (${rp(totalModal)} ÷ ${pcs})</span><strong>${rp(hpp)}</strong></div>
      <div class="breakdown-row"><span>5. WA / Offline (Input ${rp(rawWaPrice)}, bulat ${rp(step)} • ≈${margin}%)</span><strong>${rp(pDirect)}</strong></div>
      <div class="breakdown-row"><span>6. Reseller (HPP + ${resMargin}%, bulat ${rp(step)})</span><strong>${rp(pReseller)}</strong></div>
      <div class="breakdown-row"><span>7. Shopee (biaya ${shPct}% + proses ${rp(shProc)})</span><strong>${rp(pShopee)}</strong></div>
      <div class="breakdown-row"><span>8. TikTok Shop (biaya ${ttPct}% + proses ${rp(ttProc)})</span><strong>${rp(pTiktok)}</strong></div>
    `;
  }

  const mpVals = {};
  [...shIds, ...ttIds].forEach((id) => { mpVals[id] = document.getElementById(id).value; });
  localStorage.setItem('kba_v23_calc', JSON.stringify({
    baseModal: quickModalEl.value, w: totalWeightEl.value, u: totalWeightUnitEl.value,
    s: packSizeEl.value, pcs, pType: packTypeEl.value, pCost, waPrice: manualWaPriceEl.value,
    resMargin, step, mpVals
  }));

  return { baseModal, pCost, totalModal, pcs, hpp, profitPack, totalProfit, pDirect, pReseller, pShopee, pTiktok, margin, resMargin, step, shPct, shProc, ttPct, ttProc };
}

function loadCalc() {
  const saved = readStorage('kba_v23_calc', null);
  if (!saved) return;
  quickModalEl.value = saved.baseModal ?? 350000;
  totalWeightEl.value = saved.w ?? 5;
  totalWeightUnitEl.value = saved.u ?? '1000';
  packSizeEl.value = saved.s ?? '100';
  yieldPcsEl.value = saved.pcs ?? 50;
  packTypeEl.value = saved.pType ?? 'stiker';
  packCostEl.value = saved.pCost ?? 500;
  manualWaPriceEl.value = saved.waPrice ?? 10000;
  resellerMarginEl.value = saved.resMargin ?? 20;
  roundToEl.value = saved.step ?? '500';
  if (saved.mpVals) {
    Object.keys(saved.mpVals).forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = saved.mpVals[id];
    });
  }
}

/* Dropdown Toko & Bahan */
function getAllStoreNames() {
  const customNames = [...defaultStores];
  partnerLogs.forEach((p) => {
    if (p.partner && !baseChannels.includes(p.partner) && !customNames.includes(p.partner)) customNames.push(p.partner);
  });
  salesLogs.forEach((s) => {
    if (s.customer && !baseChannels.includes(s.customer) && !customNames.includes(s.customer)) customNames.push(s.customer);
  });
  return customNames;
}

function updateSaleCustomerDropdown() {
  const sel = document.getElementById('saleCustomerSelect');
  if (!sel) return;
  const currentVal = sel.value;
  const stores = getAllStoreNames();

  sel.innerHTML =
    `<optgroup label="Channel Umum">` +
    baseChannels.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('') +
    `</optgroup>` +
    `<optgroup label="Toko Oleh-Oleh / Mitra">` +
    stores.map((n) => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join('') +
    `</optgroup>` +
    `<option value="__other__">+ Lainnya (tulis sendiri)</option>`;

  if ([...sel.options].some((o) => o.value === currentVal)) sel.value = currentVal;

  const dl = document.getElementById('storeDataList');
  if (dl) dl.innerHTML = stores.map((n) => `<option value="${escapeHtml(n)}"></option>`).join('');
}

document.getElementById('saleCustomerSelect')?.addEventListener('change', (e) => {
  const val = e.target.value;
  const otherWrap = document.getElementById('saleCustomerOtherWrap');
  const otherInput = document.getElementById('saleCustomerOther');
  otherWrap.style.display = val === '__other__' ? 'block' : 'none';
  if (val === '__other__') otherInput?.focus();

  const c = calc();
  const priceEl = document.getElementById('salePrice');
  if (val === 'Shopee') priceEl.value = c.pShopee;
  else if (val === 'TikTok Shop') priceEl.value = c.pTiktok;
  else if (val === 'Reseller') priceEl.value = c.pReseller;
  else priceEl.value = c.pDirect;
});

function getAllMaterialNames() {
  const names = [...DEFAULT_MATERIALS];
  [...ingredients, ...matLogs].forEach((item) => {
    const clean = (item.name || '').trim();
    if (clean && !names.some((n) => n.toLowerCase() === clean.toLowerCase())) names.push(clean);
  });
  return names;
}

function updateMaterialDropdown() {
  const sel = document.getElementById('matNameSelect');
  if (!sel) return;
  const currentVal = sel.value;
  const materials = getAllMaterialNames();

  sel.innerHTML =
    materials.map((n) => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join('') +
    `<option value="__other__">+ Lainnya (tambah bahan baru)</option>`;

  if ([...sel.options].some((o) => o.value === currentVal)) sel.value = currentVal;
}

document.getElementById('matNameSelect')?.addEventListener('change', (e) => {
  const otherWrap = document.getElementById('matNameOtherWrap');
  const otherInput = document.getElementById('matNameOther');
  const isOther = e.target.value === '__other__';
  if (otherWrap) otherWrap.style.display = isOther ? 'block' : 'none';
  if (isOther) otherInput?.focus();
});

window.openQuickMaterialModal = function(materialName = '') {
  updateMaterialDropdown();
  const sel = document.getElementById('matNameSelect');
  const otherWrap = document.getElementById('matNameOtherWrap');
  const otherInput = document.getElementById('matNameOther');

  if (sel && materialName) {
    if ([...sel.options].some((o) => o.value === materialName)) {
      sel.value = materialName;
      if (otherWrap) otherWrap.style.display = 'none';
      if (otherInput) otherInput.value = '';
    } else {
      sel.value = '__other__';
      if (otherWrap) otherWrap.style.display = 'block';
      if (otherInput) otherInput.value = materialName;
    }
  } else if (sel && otherWrap) {
    otherWrap.style.display = sel.value === '__other__' ? 'block' : 'none';
  }
  openModal('modalMaterial');
};

window.openNewMaterialModal = function() {
  updateMaterialDropdown();
  const sel = document.getElementById('matNameSelect');
  const otherWrap = document.getElementById('matNameOtherWrap');
  const otherInput = document.getElementById('matNameOther');
  if (sel) sel.value = '__other__';
  if (otherWrap) otherWrap.style.display = 'block';
  if (otherInput) otherInput.value = '';
  openModal('modalMaterial');
  if (otherInput) setTimeout(() => otherInput.focus(), 50);
};

function renderMaterialQuickChips() {
  const wrap = document.getElementById('materialQuickChips');
  if (!wrap) return;
  wrap.innerHTML = getAllMaterialNames().map((name) => `
    <button type="button" class="btn btn-outline btn-xs" onclick="openQuickMaterialModal('${escapeJsArg(name)}')">${escapeHtml(name)}</button>
  `).join('');
}

document.getElementById('matType')?.addEventListener('change', (e) => {
  document.getElementById('matPriceField').style.display = e.target.value === 'in' ? 'block' : 'none';
});

/* Filter Tanggal & Periode */
function parseYmdParts(dateStr) {
  const clean = /^\d{4}-\d{2}-\d{2}$/.test(dateStr || '') ? dateStr : today;
  const [y, m, d] = clean.split('-').map(Number);
  return { year: y, month: m, day: d, iso: clean };
}

function getWeekRange(dateStr) {
  const { year, month, day } = parseYmdParts(dateStr);
  const dt = new Date(year, month - 1, day);
  const dow = dt.getDay();
  const diffToMon = dow === 0 ? -6 : 1 - dow;
  const start = new Date(year, month - 1, day + diffToMon);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
  const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return { start: fmt(start), end: fmt(end) };
}

function isInPeriod(dateStr, refDate, mode) {
  if (mode === 'all') return true;
  const cur = parseYmdParts(dateStr);
  const ref = parseYmdParts(refDate);
  if (mode === 'day') return cur.iso === ref.iso;
  if (mode === 'year') return cur.year === ref.year;
  if (mode === 'month') return cur.year === ref.year && cur.month === ref.month;
  if (mode === 'week') {
    const wr = getWeekRange(ref.iso);
    return cur.iso >= wr.start && cur.iso <= wr.end;
  }
  return true;
}

function getReportPeriodLabel(refDate) {
  if (reportPeriod === 'week') {
    const wr = getWeekRange(refDate);
    return `Mingguan (${wr.start} s/d ${wr.end})`;
  }
  if (reportPeriod === 'year') return `Tahunan (${refDate.slice(0, 4)})`;
  if (reportPeriod === 'all') return 'Semua Riwayat';
  return `Bulanan (${refDate.slice(0, 7)})`;
}

window.setReportPeriod = function(period) {
  reportPeriod = period;
  renderAll();
};

function ensureReportControls() {
  const tabReport = document.getElementById('tabReport');
  if (!tabReport || document.getElementById('reportPeriodBar')) return;

  const bar = document.createElement('div');
  bar.id = 'reportPeriodBar';
  bar.className = 'card';
  bar.innerHTML = `
    <div class="detail-head" style="margin-bottom:8px;">
      <div>
        <strong>Periode Laporan & Cetak</strong>
        <small id="reportPeriodRangeText" style="display:block;">Bulanan</small>
      </div>
      <input type="date" id="reportPeriodRef" value="${today}" style="min-height:36px;padding:6px 10px;width:auto;" />
    </div>
    <div class="ing-picker-chips" id="reportPeriodChips" style="margin-bottom:0;">
      <button type="button" class="btn btn-xs btn-outline" data-p="week" onclick="setReportPeriod('week')">Mingguan</button>
      <button type="button" class="btn btn-xs btn-primary" data-p="month" onclick="setReportPeriod('month')">Bulanan</button>
      <button type="button" class="btn btn-xs btn-outline" data-p="year" onclick="setReportPeriod('year')">Tahunan</button>
      <button type="button" class="btn btn-xs btn-outline" data-p="all" onclick="setReportPeriod('all')">Semua</button>
    </div>
  `;
  tabReport.prepend(bar);
  document.getElementById('reportPeriodRef').addEventListener('change', renderAll);
}

function getCashMonthKey() {
  const picker = document.getElementById('cashPeriodRef')?.value;
  if (picker && /^\d{4}-\d{2}-\d{2}$/.test(picker)) return picker.slice(0, 7);
  return (document.getElementById('cashDate')?.value || today).slice(0, 7);
}

function ensureCashDateSelectors() {
  const cashDateEl = document.getElementById('cashDate');
  if (!cashDateEl) return;

  if (!document.getElementById('cashDaySelect')) {
    const wrap = document.createElement('div');
    wrap.className = 'form-grid-3';
    wrap.style.marginTop = '8px';
    wrap.innerHTML = `
      <div>
        <label style="display:block;font-size:0.72rem;font-weight:700;color:var(--muted);margin-bottom:3px;">Tanggal</label>
        <select id="cashDaySelect" style="min-height:38px;padding:6px 8px;font-size:0.86rem;"></select>
      </div>
      <div>
        <label style="display:block;font-size:0.72rem;font-weight:700;color:var(--muted);margin-bottom:3px;">Bulan</label>
        <select id="cashMonthSelect" style="min-height:38px;padding:6px 8px;font-size:0.86rem;">
          <option value="01">Januari</option><option value="02">Februari</option><option value="03">Maret</option>
          <option value="04">April</option><option value="05">Mei</option><option value="06">Juni</option>
          <option value="07">Juli</option><option value="08">Agustus</option><option value="09">September</option>
          <option value="10">Oktober</option><option value="11">November</option><option value="12">Desember</option>
        </select>
      </div>
      <div>
        <label style="display:block;font-size:0.72rem;font-weight:700;color:var(--muted);margin-bottom:3px;">Tahun</label>
        <select id="cashYearSelect" style="min-height:38px;padding:6px 8px;font-size:0.86rem;"></select>
      </div>
    `;
    cashDateEl.insertAdjacentElement('afterend', wrap);

    const daySel = document.getElementById('cashDaySelect');
    const monthSel = document.getElementById('cashMonthSelect');
    const yearSel = document.getElementById('cashYearSelect');

    daySel.innerHTML = Array.from({ length: 31 }, (_, i) => {
      const v = String(i + 1).padStart(2, '0');
      return `<option value="${v}">${i + 1}</option>`;
    }).join('');

    const curYear = new Date().getFullYear();
    yearSel.innerHTML = Array.from({ length: 7 }, (_, i) => {
      const y = curYear - 3 + i;
      return `<option value="${y}">${y}</option>`;
    }).join('');

    const syncToDate = () => {
      const y = Number(yearSel.value);
      const m = Number(monthSel.value);
      const maxDay = new Date(y, m, 0).getDate();
      const d = Math.min(Number(daySel.value), maxDay);
      daySel.value = String(d).padStart(2, '0');
      cashDateEl.value = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    };

    cashDateEl.addEventListener('change', () => {
      const p = parseYmdParts(cashDateEl.value);
      yearSel.value = String(p.year);
      monthSel.value = String(p.month).padStart(2, '0');
      daySel.value = String(p.day).padStart(2, '0');
    });
    [daySel, monthSel, yearSel].forEach((el) => el.addEventListener('change', syncToDate));
  }

  const p = parseYmdParts(cashDateEl.value);
  document.getElementById('cashYearSelect').value = String(p.year);
  document.getElementById('cashMonthSelect').value = String(p.month).padStart(2, '0');
  document.getElementById('cashDaySelect').value = String(p.day).padStart(2, '0');
}

window.setCashPeriod = function(period) {
  cashPeriod = period;
  renderAll();
};

function ensureCashControls() {
  ensureCashDateSelectors();
  const tabCash = document.getElementById('tabCash');
  if (!tabCash) return;

  const sectionBar = tabCash.querySelector('.section-bar');
  if (sectionBar && !document.getElementById('cashBuyMatBtn')) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'cashBuyMatBtn';
    btn.className = 'btn btn-outline btn-sm';
    btn.textContent = '+ Beli Bahan';
    btn.addEventListener('click', () => {
      document.getElementById('matType').value = 'in';
      document.getElementById('matPriceField').style.display = 'block';
      openQuickMaterialModal();
    });

    const catKasBtn = sectionBar.querySelector('button[onclick*="modalCash"]');
    if (catKasBtn) {
      const wrap = document.createElement('div');
      wrap.style.display = 'flex';
      wrap.style.gap = '8px';
      wrap.style.flexWrap = 'wrap';
      catKasBtn.replaceWith(wrap);
      wrap.append(btn, catKasBtn);
    }
  }

  if (sectionBar && !document.getElementById('cashPeriodBar')) {
    const bar = document.createElement('div');
    bar.id = 'cashPeriodBar';
    bar.className = 'card';
    bar.innerHTML = `
      <div class="detail-head" style="margin-bottom:8px;">
        <div>
          <strong>Periode Buku Kas</strong>
          <small id="cashPeriodRangeText" style="display:block;">Bulanan</small>
        </div>
        <input type="date" id="cashPeriodRef" value="${today}" style="min-height:36px;padding:6px 10px;width:auto;" />
      </div>
      <div class="ing-picker-chips" id="cashPeriodChips" style="margin-bottom:0;">
        <button type="button" class="btn btn-xs btn-outline" data-p="day" onclick="setCashPeriod('day')">Harian</button>
        <button type="button" class="btn btn-xs btn-outline" data-p="week" onclick="setCashPeriod('week')">Mingguan</button>
        <button type="button" class="btn btn-xs btn-primary" data-p="month" onclick="setCashPeriod('month')">Bulanan</button>
        <button type="button" class="btn btn-xs btn-outline" data-p="year" onclick="setCashPeriod('year')">Tahunan</button>
        <button type="button" class="btn btn-xs btn-outline" data-p="all" onclick="setCashPeriod('all')">Semua</button>
      </div>
    `;
    sectionBar.insertAdjacentElement('beforebegin', bar);
    document.getElementById('cashPeriodRef').addEventListener('change', renderAll);
  }

  if (sectionBar && !document.getElementById('openingCashBar')) {
    const mk = getCashMonthKey();
    const bar = document.createElement('div');
    bar.id = 'openingCashBar';
    bar.className = 'card';
    bar.innerHTML = `
      <div class="detail-head" style="margin-bottom:0;">
        <div>
          <strong id="openingCashLabel">Saldo Awal Kas (${mk})</strong>
          <small style="display:block;">Diinput manual • ikut dihitung ke Saldo Kas Saat Ini</small>
        </div>
        <div class="detail-actions">
          <input type="number" id="openingCashInput" min="0" inputmode="numeric" placeholder="0" value="${openingCashByMonth[mk] ?? 0}" style="min-height:36px;padding:6px 10px;width:145px;" />
          <button type="button" class="btn btn-primary btn-xs" id="saveOpeningCashBtn">Simpan</button>
        </div>
      </div>
    `;
    document.getElementById('cashPeriodBar').insertAdjacentElement('afterend', bar);

    document.getElementById('saveOpeningCashBtn').addEventListener('click', () => {
      const key = getCashMonthKey();
      const val = Math.max(0, Number(document.getElementById('openingCashInput').value) || 0);
      openingCashByMonth[key] = val;
      localStorage.setItem('kba_v26_opening_cash', JSON.stringify(openingCashByMonth));
      renderAll();
      toast(`Saldo awal ${key} disimpan: ${rp(val)}`);
    });
  }
}

function saveAll() {
  localStorage.setItem('kba_v23_prod', JSON.stringify(prodLogs));
  localStorage.setItem('kba_v23_partner', JSON.stringify(partnerLogs));
  localStorage.setItem('kba_v23_mat', JSON.stringify(matLogs));
  localStorage.setItem('kba_v23_cash', JSON.stringify(cashLogs));
  localStorage.setItem('kba_v23_sales', JSON.stringify(salesLogs));
  localStorage.setItem('kba_v23_calchist', JSON.stringify(calcHistory));
}

document.getElementById('saveCalcBtn')?.addEventListener('click', () => {
  const c = calc();
  calcHistory.unshift({
    date: new Date().toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }),
    mode: calcMode === 'detail' ? 'Rinci Bahan' : 'Hitung Cepat',
    size: SIZE_LABEL[packSizeEl.value] || packSizeEl.value,
    pcs: c.pcs, baseModal: c.baseModal, pCost: c.pCost, totalModal: c.totalModal,
    hpp: Math.round(c.hpp), profitPack: Math.round(c.profitPack), totalProfit: Math.round(c.totalProfit),
    margin: c.margin, resMargin: c.resMargin, step: c.step,
    shPct: c.shPct, shProc: c.shProc, ttPct: c.ttPct, ttProc: c.ttProc,
    pDirect: c.pDirect, pReseller: c.pReseller, pShopee: c.pShopee, pTiktok: c.pTiktok,
    ingredients: calcMode === 'detail'
      ? ingredients.map((x) => ({ name: x.name, unit: x.unit || getDefaultUnit(x.name), cost: Number(x.cost) || 0 }))
      : []
  });
  saveAll();
  renderAll();
  toast('Riwayat perhitungan disimpan!');
});

window.toggleCalcDetail = function(i) {
  document.getElementById(`calcDetail-${i}`)?.classList.toggle('open');
};

function normSize(sz) {
  const k = String(sz || '').trim().toLowerCase();
  if (k === '50g' || k === '50 gr') return '50';
  if (k === '65g' || k === '65 gr') return '65';
  if (k === '75g' || k === '75 gr') return '75';
  if (k === '100g' || k === '100 gr') return '100';
  if (k === '500g' || k === '500 gr') return '500';
  if (k === '1kg' || k === '1000g' || k === '1000 gr') return '1000';
  if (k === '1 ball') return 'ball';
  return k;
}

function getStockMap() {
  const stockMap = {};
  SIZES.forEach((s) => { stockMap[s] = 0; });
  prodLogs.forEach((p) => { const s = normSize(p.size); stockMap[s] = (stockMap[s] || 0) + (Number(p.pcs) || 0); });
  partnerLogs.forEach((p) => { const s = normSize(p.size); stockMap[s] = (stockMap[s] || 0) - (Number(p.pcs) || 0); });
  salesLogs.forEach((s) => { const sz = normSize(s.size); stockMap[sz] = (stockMap[sz] || 0) - (Number(s.pcs) || 0); });
  return stockMap;
}

function canDeductStock(size, pcs) {
  const s = normSize(size);
  const avail = Number(getStockMap()[s]) || 0;
  if (pcs > avail) toast(`Peringatan: stok ${SIZE_LABEL[s] || s} tersisa ${avail} pcs.`);
  return true;
}

function renderAll() {
  const stockMap = getStockMap();
  let totalFinished = 0;
  let hasNegative = false;
  document.getElementById('finishedGrid').innerHTML = SIZES.map((s) => {
    const raw = Number(stockMap[s]) || 0;
    if (raw < 0) hasNegative = true;
    totalFinished += raw;
    return `<div class="stock-tile"><small>${SIZE_LABEL[s]}</small><strong>${raw} pcs</strong></div>`;
  }).join('');
  document.getElementById('stockTotalPcs').textContent = `${totalFinished} pcs${hasNegative ? ' (cek jual/mitra)' : ''}`;

  document.getElementById('prodList').innerHTML = prodLogs.length === 0
    ? '<div class="empty-msg">Belum ada catatan produksi.</div>'
    : prodLogs.map((p, i) => `
      <div class="row-card">
        <div>
          <strong>+${Number(p.pcs) || 0} pcs (${escapeHtml(SIZE_LABEL[normSize(p.size)] || p.size)})</strong>
          <small>${escapeHtml(p.date)} • Kotor ${escapeHtml(p.gross)}${escapeHtml(p.unit)} / Bersih ${escapeHtml(p.net)}${escapeHtml(p.unit)}${p.hpp ? ' • HPP ' + rp(p.hpp) + '/pcs' : ''}</small>
        </div>
        <button class="btn btn-danger btn-xs" onclick="delItem('prod', ${i})">Hapus</button>
      </div>`).join('');

  const histEl = document.getElementById('calcHistoryList');
  if (histEl) {
    histEl.innerHTML = calcHistory.length === 0
      ? '<div class="empty-msg">Belum ada riwayat perhitungan disimpan.</div>'
      : calcHistory.map((h, i) => {
          const ingDetail = (h.ingredients && h.ingredients.length > 0)
            ? `<div class="hist-sub-title">Rincian Bahan:</div>` +
              h.ingredients.map((ing) => `<div class="breakdown-row"><span>• ${escapeHtml(ing.name || '-')} (${escapeHtml(ing.unit || '-')})</span><strong>${rp(ing.cost)}</strong></div>`).join('')
            : '';

          return `
            <div class="row-card calc-hist-card" onclick="toggleCalcDetail(${i})">
              <div class="calc-hist-main">
                <div class="calc-hist-head">
                  <div>
                    <strong>${escapeHtml(h.size)} • ${Number(h.pcs) || 0} pcs (${escapeHtml(h.mode)})</strong>
                    <small>${escapeHtml(h.date)} • Modal ${rp(h.totalModal)} • HPP ${rp(h.hpp)}</small>
                    <div class="calc-hist-prices">WA ${rp(h.pDirect)} • Reseller ${rp(h.pReseller)} • Shopee ${rp(h.pShopee)} • TikTok ${rp(h.pTiktok)}</div>
                    <small class="hist-tap-hint">Klik untuk lihat detail perhitungan ▾</small>
                  </div>
                  <button type="button" class="btn btn-danger btn-xs" onclick="event.stopPropagation(); delItem('calchist', ${i})">Hapus</button>
                </div>
                <div class="calc-hist-detail" id="calcDetail-${i}">
                  ${h.baseModal !== undefined ? `<div class="breakdown-row"><span>1. Modal Bahan</span><strong>${rp(h.baseModal)}</strong></div>` : ''}
                  ${h.pCost !== undefined ? `<div class="breakdown-row"><span>2. Biaya Kemasan (${rp(h.pCost)} × ${h.pcs} pcs)</span><strong>${rp(h.pCost * h.pcs)}</strong></div>` : ''}
                  <div class="breakdown-row"><span>3. Total Modal Produksi</span><strong>${rp(h.totalModal)}</strong></div>
                  <div class="breakdown-row"><span>4. HPP / Pcs</span><strong>${rp(h.hpp)}</strong></div>
                  <div class="breakdown-row"><span>5. WA / Offline ${h.margin !== undefined ? `(≈${h.margin}%)` : ''}</span><strong>${rp(h.pDirect)}</strong></div>
                  ${h.profitPack !== undefined ? `<div class="breakdown-row"><span>6. Untung / Pcs (Total ${rp(h.totalProfit)})</span><strong>${rp(h.profitPack)}</strong></div>` : ''}
                  <div class="breakdown-row"><span>7. Reseller ${h.resMargin !== undefined ? `(HPP + ${h.resMargin}%)` : ''}</span><strong>${rp(h.pReseller)}</strong></div>
                  <div class="breakdown-row"><span>8. Shopee ${h.shPct !== undefined ? `(biaya ${h.shPct}% + proses ${rp(h.shProc || 0)})` : ''}</span><strong>${rp(h.pShopee)}</strong></div>
                  <div class="breakdown-row"><span>9. TikTok Shop ${h.ttPct !== undefined ? `(biaya ${h.ttPct}% + proses ${rp(h.ttProc || 0)})` : ''}</span><strong>${rp(h.pTiktok)}</strong></div>
                  ${ingDetail}
                </div>
              </div>
            </div>`;
        }).join('');
  }

  let totalPartnerPcs = 0;
  let partnerValue = 0;
  partnerLogs.forEach((p) => { totalPartnerPcs += Number(p.pcs) || 0; partnerValue += (Number(p.pcs) || 0) * (Number(p.price) || 0); });
  document.getElementById('partnerTotalPcs').textContent = `${totalPartnerPcs} pcs`;
  document.getElementById('partnerList').innerHTML = partnerLogs.length === 0
    ? '<div class="empty-msg">Belum ada pengiriman ke mitra.</div>'
    : partnerLogs.map((p, i) => `
      <div class="row-card">
        <div><strong>${escapeHtml(p.partner)}</strong><small>${escapeHtml(p.date)} • ${Number(p.pcs) || 0} pcs (${escapeHtml(SIZE_LABEL[normSize(p.size)] || p.size)})</small></div>
        <div class="row-right"><strong>${rp((Number(p.pcs) || 0) * (Number(p.price) || 0))}</strong><button class="btn btn-danger btn-xs" onclick="delItem('partner', ${i})">Hapus</button></div>
      </div>`).join('');

  document.getElementById('materialList').innerHTML = matLogs.length === 0
    ? '<div class="empty-msg">Belum ada catatan stok bahan.</div>'
    : matLogs.map((m, i) => {
        const unitPrice = (m.price > 0 && m.qty > 0) ? Math.round(m.price / m.qty) : 0;
        let trendHtml = '';
        if (unitPrice > 0) {
          const prev = matLogs.slice(i + 1).find((x) => x.name.trim().toLowerCase() === m.name.trim().toLowerCase() && x.unit === m.unit && x.price > 0 && x.qty > 0);
          if (prev) {
            const prevUnit = Math.round(prev.price / prev.qty);
            if (unitPrice > prevUnit) trendHtml = ' • <span class="text-danger">▲ Naik</span>';
            else if (unitPrice < prevUnit) trendHtml = ' • <span class="text-success">▼ Turun</span>';
            else trendHtml = ' • <span>= Tetap</span>';
          }
        }
        return `
          <div class="row-card">
            <div>
              <strong>${escapeHtml(m.name)}</strong>
              <small>${escapeHtml(m.date || today)} • ${escapeHtml(m.qty)} ${escapeHtml(m.unit)}${m.price > 0 ? ' • ' + rp(m.price) + ' (' + rp(unitPrice) + '/' + escapeHtml(m.unit) + ')' : ''}${trendHtml}</small>
            </div>
            <div class="row-right">
              <span class="${m.type === 'in' ? 'badge-in' : 'badge-out'}">${m.type === 'in' ? 'Masuk' : 'Keluar'}</span>
              <button class="btn btn-danger btn-xs" onclick="delItem('mat', ${i})">Hapus</button>
            </div>
          </div>`;
      }).join('');

  ensureCashControls();
  const refDate = document.getElementById('cashPeriodRef')?.value || today;
  const mk = getCashMonthKey();
  const openingCash = Number(openingCashByMonth[mk]) || 0;

  document.querySelectorAll('#cashPeriodChips button').forEach((b) => {
    const active = b.dataset.p === cashPeriod;
    b.classList.toggle('btn-primary', active);
    b.classList.toggle('btn-outline', !active);
  });

  const rangeEl = document.getElementById('cashPeriodRangeText');
  if (rangeEl) {
    if (cashPeriod === 'day') rangeEl.textContent = `Harian • ${refDate}`;
    else if (cashPeriod === 'week') {
      const wr = getWeekRange(refDate);
      rangeEl.textContent = `Mingguan • ${wr.start} s/d ${wr.end}`;
    } else if (cashPeriod === 'year') rangeEl.textContent = `Tahunan • ${refDate.slice(0, 4)}`;
    else if (cashPeriod === 'all') rangeEl.textContent = 'Semua Riwayat';
    else rangeEl.textContent = `Bulanan • ${mk}`;
  }

  const openLabel = document.getElementById('openingCashLabel');
  if (openLabel) openLabel.textContent = `Saldo Awal Kas (${mk})`;
  const openInput = document.getElementById('openingCashInput');
  if (openInput && document.activeElement !== openInput) openInput.value = openingCash;

  const filteredCash = cashLogs.filter((c) => isInPeriod(c.date, refDate, cashPeriod));
  let cashIn = 0;
  let cashOut = 0;
  filteredCash.forEach((c) => {
    if (c.type === 'in') cashIn += Number(c.amount) || 0;
    else cashOut += Number(c.amount) || 0;
  });
  document.getElementById('cashBalance').textContent = rp(openingCash + cashIn - cashOut);
  document.getElementById('cashInTotal').textContent = rp(cashIn);
  document.getElementById('cashOutTotal').textContent = rp(cashOut);
  document.getElementById('cashList').innerHTML = filteredCash.length === 0
    ? '<div class="empty-msg">Belum ada catatan kas pada periode ini.</div>'
    : filteredCash.map((c) => {
        const realIdx = cashLogs.indexOf(c);
        return `
          <div class="row-card">
            <div><strong>${escapeHtml(c.note)}</strong><small>${escapeHtml(c.date)}</small></div>
            <div class="row-right"><strong class="${c.type === 'in' ? 'text-success' : 'text-danger'}">${c.type === 'in' ? '+' : '-'}${rp(c.amount)}</strong><button class="btn btn-danger btn-xs" onclick="delItem('cash', ${realIdx})">Hapus</button></div>
          </div>`;
      }).join('');

  let rev = 0, sProfit = 0, sPcs = 0;
  salesLogs.forEach((s) => {
    const pcs = Number(s.pcs) || 0;
    const price = Number(s.price) || 0;
    const cost = Number(s.cost) || 0;
    rev += pcs * price;
    sProfit += pcs * (price - cost);
    sPcs += pcs;
  });
  document.getElementById('salesTotalRevenue').textContent = rp(rev);
  document.getElementById('salesTotalProfit').textContent = rp(sProfit);
  document.getElementById('salesTotalPcs').textContent = `${sPcs} pcs`;
  document.getElementById('salesList').innerHTML = salesLogs.length === 0
    ? '<div class="empty-msg">Belum ada transaksi penjualan.</div>'
    : salesLogs.map((s, i) => {
        const pcs = Number(s.pcs) || 0;
        const price = Number(s.price) || 0;
        const cost = Number(s.cost) || 0;
        return `
          <div class="row-card">
            <div><strong>${escapeHtml(s.customer)} (${pcs} pcs ${escapeHtml(SIZE_LABEL[normSize(s.size)] || s.size)})</strong><small>${escapeHtml(s.date)} • Laba ${rp(pcs * (price - cost))}</small></div>
            <div class="row-right"><strong>${rp(pcs * price)}</strong><button class="btn btn-danger btn-xs" onclick="delItem('sales', ${i})">Hapus</button></div>
          </div>`;
      }).join('');

  const { hpp } = calc();
  const validProdHpp = prodLogs.map((p) => Number(p.hpp) || 0).filter((v) => v > 0);
  const avgProdHpp = validProdHpp.length ? Math.round(validProdHpp.reduce((a, b) => a + b, 0) / validProdHpp.length) : 0;
  const fallbackHpp = hpp > 0 ? hpp : avgProdHpp;

  let stockVal = 0;
  SIZES.forEach((s) => { stockVal += Math.max(0, Number(stockMap[s]) || 0) * getUnitHppForSize(s, fallbackHpp); });

  ensureReportControls();
  const repRef = document.getElementById('reportPeriodRef')?.value || today;
  document.querySelectorAll('#reportPeriodChips button').forEach((b) => {
    const active = b.dataset.p === reportPeriod;
    b.classList.toggle('btn-primary', active);
    b.classList.toggle('btn-outline', !active);
  });
  const repRangeEl = document.getElementById('reportPeriodRangeText');
  if (repRangeEl) repRangeEl.textContent = getReportPeriodLabel(repRef);

  const repSales = salesLogs.filter((s) => isInPeriod(s.date, repRef, reportPeriod));
  const repCash = cashLogs.filter((c) => isInPeriod(c.date, repRef, reportPeriod));
  const repRevenue = repSales.reduce((sum, s) => sum + ((Number(s.pcs) || 0) * (Number(s.price) || 0)), 0);
  const repCashIn = repCash.filter((c) => c.type === 'in').reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
  const repExpense = repCash.filter((c) => c.type === 'out').reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
  const repOpening = Number(openingCashByMonth[repRef.slice(0, 7)]) || 0;
  const repCashBal = reportPeriod === 'all' ? (repCashIn - repExpense) : (repOpening + repCashIn - repExpense);

  document.getElementById('repRevenue').textContent = rp(repRevenue);
  document.getElementById('repExpense').textContent = rp(repExpense);
  document.getElementById('repNetProfit').textContent = rp(repRevenue - repExpense);
  document.getElementById('balCash').textContent = rp(repCashBal);
  document.getElementById('balStockVal').textContent = rp(stockVal);
  document.getElementById('balPartnerVal').textContent = rp(partnerValue);
  document.getElementById('balTotalAssets').textContent = rp(repCashBal + stockVal + partnerValue);

  updateSaleCustomerDropdown();
  updateMaterialDropdown();
  renderMaterialQuickChips();
}

window.delItem = function(type, i) {
  if (type === 'prod') prodLogs.splice(i, 1);
  if (type === 'partner') partnerLogs.splice(i, 1);
  if (type === 'mat') matLogs.splice(i, 1);
  if (type === 'cash') cashLogs.splice(i, 1);
  if (type === 'sales') salesLogs.splice(i, 1);
  if (type === 'calchist') calcHistory.splice(i, 1);
  saveAll();
  renderAll();
  toast('Data dihapus.');
};

/* Submit Form */
document.getElementById('formProd')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const size = normSize(document.getElementById('prodSize').value);
  const pcs = Number(document.getElementById('prodPcs').value) || 0;
  const inputHpp = Math.max(0, Number(document.getElementById('prodHppInput')?.value) || 0);
  if (inputHpp > 0) {
    hppBySize[size] = Math.round(inputHpp);
    hppBySize._manual = { ...(hppBySize._manual || {}), [size]: true };
    localStorage.setItem('kba_v26_hpp_size', JSON.stringify(hppBySize));
  }
  prodLogs.unshift({
    date: document.getElementById('prodDate').value,
    gross: Number(document.getElementById('prodGross').value) || 0,
    net: Number(document.getElementById('prodNet').value) || 0,
    unit: document.getElementById('prodWeightUnit').value,
    size, pcs, hpp: inputHpp > 0 ? Math.round(inputHpp) : 0
  });
  saveAll(); renderAll(); closeModals();
  toast('Stok & HPP ukuran disimpan!');
});

document.getElementById('formPartner')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const size = normSize(document.getElementById('partSize').value);
  const pcs = Number(document.getElementById('partPcs').value) || 0;
  if (!canDeductStock(size, pcs)) return;
  partnerLogs.unshift({
    date: document.getElementById('partDate').value,
    partner: document.getElementById('partName').value.trim(),
    size, pcs, price: Number(document.getElementById('partPrice').value) || 0
  });
  saveAll(); renderAll(); closeModals();
  toast('Pengiriman mitra dicatat!');
});

document.getElementById('formMaterial')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const date = document.getElementById('matDate').value || today;
  const sel = document.getElementById('matNameSelect');
  const other = document.getElementById('matNameOther');
  const name = sel?.value === '__other__' ? (other?.value || '').trim() : (sel?.value || '').trim();
  if (!name) { toast('Isi nama bahan baru dulu.'); return; }

  const type = document.getElementById('matType').value;
  const qty = Number(document.getElementById('matQty').value) || 0;
  const unit = document.getElementById('matUnit').value;
  const price = type === 'in' ? (Number(document.getElementById('matPrice').value) || 0) : 0;

  matLogs.unshift({ date, name, type, qty, unit, price });
  if (type === 'in' && price > 0) cashLogs.unshift({ date, type: 'out', amount: price, note: `Beli bahan: ${name} (${qty} ${unit})` });
  saveAll(); renderAll(); closeModals();
  e.target.reset();
  document.getElementById('matDate').value = today;
  document.getElementById('matPriceField').style.display = 'block';
  document.getElementById('matNameOtherWrap').style.display = 'none';
  toast(price > 0 ? 'Bahan & update harga dicatat!' : 'Stok bahan dicatat!');
});

document.getElementById('formCash')?.addEventListener('submit', (e) => {
  e.preventDefault();
  cashLogs.unshift({
    date: document.getElementById('cashDate').value,
    type: document.getElementById('cashType').value,
    amount: Number(document.getElementById('cashAmount').value) || 0,
    note: document.getElementById('cashNote').value.trim()
  });
  saveAll(); renderAll(); closeModals();
  toast('Buku kas diperbarui!');
});

document.getElementById('formSale')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const date = document.getElementById('saleDate').value;
  const selVal = document.getElementById('saleCustomerSelect').value;
  const customer = selVal === '__other__' ? document.getElementById('saleCustomerOther').value.trim() : selVal;
  if (!customer) { toast('Isi nama toko/pelanggan dulu.'); return; }

  const size = normSize(document.getElementById('saleSize').value);
  const pcs = Number(document.getElementById('salePcs').value) || 0;
  const price = Number(document.getElementById('salePrice').value) || 0;
  const cost = Number(document.getElementById('saleCost').value) || 0;
  if (!canDeductStock(size, pcs)) return;

  salesLogs.unshift({ date, customer, size, pcs, price, cost });
  cashLogs.unshift({ date, type: 'in', amount: pcs * price, note: `Jual: ${customer} (${pcs} pcs)` });
  saveAll(); renderAll(); closeModals();
  document.getElementById('saleCustomerOther').value = '';
  document.getElementById('saleCustomerOtherWrap').style.display = 'none';
  toast('Penjualan & kas masuk dicatat!');
});

/* Salin WA, Excel & PDF */
document.getElementById('copyWaBtn')?.addEventListener('click', () => {
  const c = calc();
  const sizeText = SIZE_LABEL[packSizeEl.value] || packSizeEl.value;
  const txt =
    `*Daftar Harga Keripik Bayam Anisa (${sizeText})*\n` +
    `• WA / Offline: ${rp(c.pDirect)}\n` +
    `• Reseller: ${rp(c.pReseller)}\n` +
    `• Shopee: ${rp(c.pShopee)}\n` +
    `• TikTok Shop: ${rp(c.pTiktok)}`;
  navigator.clipboard.writeText(txt).then(() => toast('Daftar harga disalin untuk WhatsApp!'));
});

document.getElementById('exportExcelBtn')?.addEventListener('click', () => {
  if (typeof XLSX === 'undefined') { toast('Library Excel belum termuat.'); return; }
  const wb = XLSX.utils.book_new();
  const stockMap = getStockMap();
  const { hpp } = calc();
  const repRef = document.getElementById('reportPeriodRef')?.value || today;
  const repLabel = getReportPeriodLabel(repRef);

  const summarySheet = XLSX.utils.aoa_to_sheet([
    ['Laporan Pembukuan — Keripik Bayam Anisa'],
    ['Periode', repLabel],
    ['Tanggal Cetak', today],
    [],
    ['Pos', 'Nilai'],
    ['Total Omzet Penjualan', document.getElementById('repRevenue').textContent],
    ['Total Pengeluaran', document.getElementById('repExpense').textContent],
    ['Laba Bersih', document.getElementById('repNetProfit').textContent],
    ['Saldo Buku Kas', document.getElementById('balCash').textContent],
    ['Nilai Stok Produk Jadi', document.getElementById('balStockVal').textContent],
    ['Nilai Stok di Mitra', document.getElementById('balPartnerVal').textContent],
    ['Total Aset Usaha', document.getElementById('balTotalAssets').textContent]
  ]);
  const wsCash = XLSX.utils.json_to_sheet(cashLogs.filter((c) => isInPeriod(c.date, repRef, reportPeriod)).map((c) => ({ Tanggal: c.date, Jenis: c.type === 'in' ? 'Masuk' : 'Keluar', Nominal: c.amount, Keterangan: c.note })));
  const wsSales = XLSX.utils.json_to_sheet(salesLogs.filter((s) => isInPeriod(s.date, repRef, reportPeriod)).map((s) => ({ Tanggal: s.date, Pelanggan: s.customer, Ukuran: SIZE_LABEL[normSize(s.size)] || s.size, Pcs: s.pcs, Harga: s.price, Modal: s.cost, Total: s.pcs * s.price, Laba: s.pcs * (s.price - s.cost) })));
  const wsStock = XLSX.utils.json_to_sheet(SIZES.map((s) => {
    const pcs = Math.max(0, stockMap[s]);
    const unitHpp = getUnitHppForSize(s, hpp);
    return { Ukuran: SIZE_LABEL[s], Stok_Pcs: pcs, HPP_Per_Pcs: unitHpp, Subtotal_Nilai: pcs * unitHpp };
  }));
  const wsPartner = XLSX.utils.json_to_sheet(partnerLogs.filter((p) => isInPeriod(p.date, repRef, reportPeriod)).map((p) => ({ Tanggal: p.date, Mitra: p.partner, Ukuran: SIZE_LABEL[normSize(p.size)] || p.size, Pcs: p.pcs, Harga: p.price, Total: p.pcs * p.price })));
  const wsMat = XLSX.utils.json_to_sheet(matLogs.filter((m) => isInPeriod(m.date || today, repRef, reportPeriod)).map((m) => ({
    Tanggal: m.date || today, Bahan: m.name, Jenis: m.type === 'in' ? 'Masuk' : 'Keluar',
    Jumlah: m.qty, Satuan: m.unit, Total_Harga: m.price || 0,
    Harga_Per_Satuan: (m.price > 0 && m.qty > 0) ? Math.round(m.price / m.qty) : 0
  })));

  XLSX.utils.book_append_sheet(wb, summarySheet, 'Ringkasan');
  XLSX.utils.book_append_sheet(wb, wsCash, 'Buku Kas');
  XLSX.utils.book_append_sheet(wb, wsSales, 'Penjualan');
  XLSX.utils.book_append_sheet(wb, wsStock, 'Stok Produk');
  XLSX.utils.book_append_sheet(wb, wsPartner, 'Stok Mitra');
  XLSX.utils.book_append_sheet(wb, wsMat, 'Bahan Baku');
  XLSX.writeFile(wb, `Pembukuan-${reportPeriod}-KBA-${repRef}.xlsx`);
  toast('Excel lengkap diunduh!');
});

document.getElementById('exportPdfBtn')?.addEventListener('click', async () => {
  if (!window.jspdf?.jsPDF) { toast('Library PDF belum termuat.'); return; }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const repRef = document.getElementById('reportPeriodRef')?.value || today;
  const repLabel = getReportPeriodLabel(repRef);
  const logoData = await loadLogoDataUrl(LOGO_SRC);

  let textX = 14;
  if (logoData) {
    doc.addImage(logoData, 'PNG', 14, 11, 16, 16);
    textX = 34;
  }

  doc.setFontSize(14);
  doc.text('Laporan Pembukuan — Keripik Bayam Anisa', textX, 18);
  doc.setFontSize(10);
  doc.text(`Periode: ${repLabel}`, textX, 24);
  doc.autoTable({
    startY: 32,
    head: [['Pos Laporan', 'Nilai']],
    body: [
      ['Total Omzet Penjualan', document.getElementById('repRevenue').textContent],
      ['Total Pengeluaran', document.getElementById('repExpense').textContent],
      ['Laba Bersih', document.getElementById('repNetProfit').textContent],
      ['Saldo Buku Kas', document.getElementById('balCash').textContent],
      ['Nilai Stok Produk Jadi', document.getElementById('balStockVal').textContent],
      ['Nilai Stok di Mitra', document.getElementById('balPartnerVal').textContent],
      ['Total Aset Usaha', document.getElementById('balTotalAssets').textContent]
    ]
  });
  doc.save(`Laporan-${reportPeriod}-KBA-${repRef}.pdf`);
  toast('PDF diunduh!');
});

loadCalc();
renderIngredients();
setCalcMode(calcMode);
renderAll();
