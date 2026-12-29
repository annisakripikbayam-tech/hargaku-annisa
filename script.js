const SIZES = ['50', '65', '75', '100', '500', '1000', 'ball'];
const SIZE_LABEL = { '50': '50g', '65': '65g', '75': '75g', '100': '100g', '500': '500g', '1000': '1kg', 'ball': '1 ball' };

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

let prodLogs = JSON.parse(localStorage.getItem('kba_v23_prod')) || [];
let partnerLogs = JSON.parse(localStorage.getItem('kba_v23_partner')) || [];
let matLogs = JSON.parse(localStorage.getItem('kba_v23_mat')) || [];
let cashLogs = JSON.parse(localStorage.getItem('kba_v23_cash')) || [];
let salesLogs = JSON.parse(localStorage.getItem('kba_v23_sales')) || [];
let calcHistory = JSON.parse(localStorage.getItem('kba_v23_calchist')) || [];
let calcMode = localStorage.getItem('kba_v23_mode') || 'quick';
let ingredients = JSON.parse(localStorage.getItem('kba_v23_ing')) || [
  { name: 'Bayam Segar', cost: 40000 },
  { name: 'Tepung Beras & Tapioka', cost: 75000 },
  { name: 'Minyak Goreng', cost: 90000 },
  { name: 'Bumbu & Rempah', cost: 45000 },
  { name: 'Gas & Lain-lain', cost: 35000 }
];

const today = new Date().toISOString().slice(0, 10);
['prodDate', 'partDate', 'cashDate', 'saleDate', 'matDate'].forEach((id) => {
  const el = document.getElementById(id);
  if (el) el.value = today;
});

function rp(n) {
  return 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID');
}

function roundUp(n, step) {
  return n <= 0 ? 0 : Math.ceil(n / step) * step;
}

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2400);
}

const landingPage = document.getElementById('landingPage');
const appPage = document.getElementById('appPage');
const landingActions = document.getElementById('landingActions');
const appDesktopNav = document.getElementById('appDesktopNav');
const appBottomNav = document.getElementById('appBottomNav');

function showApp() {
  landingPage.style.display = 'none';
  appPage.style.display = 'block';
  landingActions.style.display = 'none';
  if (window.innerWidth >= 768) {
    appDesktopNav.style.display = 'flex';
    appBottomNav.style.display = 'none';
  } else {
    appDesktopNav.style.display = 'none';
    appBottomNav.style.display = 'grid';
  }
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

window.addEventListener('resize', () => {
  if (appPage.style.display === 'block') {
    if (window.innerWidth >= 768) {
      appDesktopNav.style.display = 'flex';
      appBottomNav.style.display = 'none';
    } else {
      appDesktopNav.style.display = 'none';
      appBottomNav.style.display = 'grid';
    }
  }
});

document.getElementById('topOpenAppBtn').addEventListener('click', showApp);
document.getElementById('startAppBtn').addEventListener('click', showApp);
document.getElementById('goHomeBtn').addEventListener('click', showLanding);
document.getElementById('backToHomeBtn').addEventListener('click', showLanding);

function switchTab(tab) {
  document.querySelectorAll('.tab-view').forEach((v) => v.classList.remove('active'));
  document.querySelectorAll('.b-nav-btn, .d-nav-btn[data-tab]').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });
  const map = { calc: 'tabCalc', stock: 'tabStock', cash: 'tabCash', sales: 'tabSales', report: 'tabReport' };
  document.getElementById(map[tab]).classList.add('active');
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
    document.getElementById(map[sub]).classList.add('active');
  });
});

window.openModal = function(id) {
  document.getElementById(id).classList.add('open');
  if (id === 'modalProd') updateProdPricePreview();
};

window.closeModals = function() {
  document.querySelectorAll('.modal').forEach((m) => m.classList.remove('open'));
};

document.querySelectorAll('.modal').forEach((m) => {
  m.addEventListener('click', (e) => {
    if (e.target === m) closeModals();
  });
});

function getIngredientsTotal() {
  return ingredients.reduce((sum, item) => sum + (Number(item.cost) || 0), 0);
}

function renderIngredients() {
  const list = document.getElementById('ingList');
  if (!list) return;
  list.innerHTML = ingredients.map((item, i) => `
    <div class="ing-row">
      <input type="text" value="${item.name.replace(/"/g, '&quot;')}" placeholder="Nama bahan" oninput="updateIng(${i}, 'name', this.value)" />
      <input type="number" min="0" inputmode="numeric" value="${item.cost}" placeholder="Biaya Rp" oninput="updateIng(${i}, 'cost', this.value)" />
      <button type="button" class="ing-del" onclick="removeIng(${i})">✕</button>
    </div>
  `).join('');
  document.getElementById('ingTotalText').textContent = rp(getIngredientsTotal());
}

window.updateIng = function(i, field, val) {
  if (field === 'cost') ingredients[i].cost = Math.max(0, Number(val) || 0);
  else ingredients[i].name = val;
  localStorage.setItem('kba_v23_ing', JSON.stringify(ingredients));
  document.getElementById('ingTotalText').textContent = rp(getIngredientsTotal());
  calc();
};

window.removeIng = function(i) {
  ingredients.splice(i, 1);
  localStorage.setItem('kba_v23_ing', JSON.stringify(ingredients));
  renderIngredients();
  calc();
};

document.getElementById('addIngBtn').addEventListener('click', () => {
  ingredients.push({ name: '', cost: 0 });
  localStorage.setItem('kba_v23_ing', JSON.stringify(ingredients));
  renderIngredients();
  calc();
});

const importIngBtn = document.getElementById('importIngBtn');
const ingExcelInput = document.getElementById('ingExcelInput');
importIngBtn.addEventListener('click', () => {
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

ingExcelInput.addEventListener('change', (e) => {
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
            parsed.push({ name, cost: Math.round(num) });
            break;
          }
        }
      });
      if (parsed.length === 0) {
        toast('Tidak ada data bahan & biaya yang terbaca.');
        return;
      }
      ingredients = parsed;
      localStorage.setItem('kba_v23_ing', JSON.stringify(ingredients));
      renderIngredients();
      calc();
      toast(`Berhasil impor ${parsed.length} bahan!`);
    } catch {
      toast('Gagal membaca file Excel/CSV.');
    }
  };
  reader.readAsArrayBuffer(file);
});

function setCalcMode(mode) {
  calcMode = mode;
  localStorage.setItem('kba_v23_mode', mode);
  document.querySelectorAll('.mode-tab').forEach((b) => {
    b.classList.toggle('active', b.dataset.mode === mode);
  });
  document.getElementById('modeQuick').classList.toggle('active', mode === 'quick');
  document.getElementById('modeDetail').classList.toggle('active', mode === 'detail');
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

function getShopeeProcess() {
  return Number(document.getElementById('shProcess').value) || 0;
}

function getTiktokFeePct() {
  return (Number(document.getElementById('ttAdmin').value) || 0)
       + (Number(document.getElementById('ttService').value) || 0)
       + (Number(document.getElementById('ttPromo').value) || 0);
}

function getTiktokProcess() {
  return Number(document.getElementById('ttProcess').value) || 0;
}

function syncYield() {
  if (packSizeEl.value === 'ball') return;
  const val = Number(totalWeightEl.value) || 0;
  const mult = Number(totalWeightUnitEl.value) || 1;
  const totalGram = val * mult;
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
  quickModalEl,
  yieldPcsEl,
  packCostEl,
  manualWaPriceEl,
  resellerMarginEl,
  roundToEl,
  ...shIds.map((id) => document.getElementById(id)),
  ...ttIds.map((id) => document.getElementById(id))
].forEach((el) => {
  el.addEventListener('input', calc);
  el.addEventListener('change', calc);
});

function calc() {
  const baseModal = calcMode === 'detail'
    ? getIngredientsTotal()
    : Math.max(0, Number(quickModalEl.value) || 0);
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
  const pShopee = shPct >= 100
    ? pDirect
    : roundUp((pDirect + shProc) / (1 - shPct / 100), step);
  const pTiktok = ttPct >= 100
    ? pDirect
    : roundUp((pDirect + ttProc) / (1 - ttPct / 100), step);

  const marginPreviewEl = document.getElementById('marginPreviewText');
  if (marginPreviewEl) marginPreviewEl.value = `${margin}%`;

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
    baseModal: quickModalEl.value,
    w: totalWeightEl.value,
    u: totalWeightUnitEl.value,
    s: packSizeEl.value,
    pcs,
    pType: packTypeEl.value,
    pCost,
    waPrice: manualWaPriceEl.value,
    resMargin,
    step,
    mpVals
  }));

  return { baseModal, pCost, totalModal, pcs, hpp, profitPack, totalProfit, pDirect, pReseller, pShopee, pTiktok, margin, resMargin, step, shPct, shProc, ttPct, ttProc };
}

function loadCalc() {
  const saved = JSON.parse(localStorage.getItem('kba_v23_calc'));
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

function getAllStoreNames() {
  const customNames = [...defaultStores];
  partnerLogs.forEach((p) => {
    if (p.partner && !baseChannels.includes(p.partner) && !customNames.includes(p.partner)) {
      customNames.push(p.partner);
    }
  });
  salesLogs.forEach((s) => {
    if (s.customer && !baseChannels.includes(s.customer) && !customNames.includes(s.customer)) {
      customNames.push(s.customer);
    }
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
    baseChannels.map((c) => `<option value="${c}">${c}</option>`).join('') +
    `</optgroup>` +
    `<optgroup label="Toko Oleh-Oleh / Mitra">` +
    stores.map((n) => `<option value="${n.replace(/"/g, '&quot;')}">${n}</option>`).join('') +
    `</optgroup>` +
    `<option value="__other__">+ Lainnya (tulis sendiri)</option>`;

  if ([...sel.options].some((o) => o.value === currentVal)) {
    sel.value = currentVal;
  }

  const dl = document.getElementById('storeDataList');
  if (dl) {
    dl.innerHTML = stores.map((n) => `<option value="${n.replace(/"/g, '&quot;')}"></option>`).join('');
  }
}

document.getElementById('saleCustomerSelect').addEventListener('change', (e) => {
  const val = e.target.value;
  const otherWrap = document.getElementById('saleCustomerOtherWrap');
  const otherInput = document.getElementById('saleCustomerOther');
  otherWrap.style.display = val === '__other__' ? 'block' : 'none';
  if (val === '__other__') otherInput.focus();

  const c = calc();
  const priceEl = document.getElementById('salePrice');
  if (val === 'Shopee') priceEl.value = c.pShopee;
  else if (val === 'TikTok Shop') priceEl.value = c.pTiktok;
  else if (val === 'Reseller') priceEl.value = c.pReseller;
  else priceEl.value = c.pDirect;
});

document.getElementById('matType').addEventListener('change', (e) => {
  document.getElementById('matPriceField').style.display = e.target.value === 'in' ? 'block' : 'none';
});

function saveAll() {
  localStorage.setItem('kba_v23_prod', JSON.stringify(prodLogs));
  localStorage.setItem('kba_v23_partner', JSON.stringify(partnerLogs));
  localStorage.setItem('kba_v23_mat', JSON.stringify(matLogs));
  localStorage.setItem('kba_v23_cash', JSON.stringify(cashLogs));
  localStorage.setItem('kba_v23_sales', JSON.stringify(salesLogs));
  localStorage.setItem('kba_v23_calchist', JSON.stringify(calcHistory));
}

function updateProdPricePreview() {
  const c = calc();
  const pcs = Math.max(0, Number(document.getElementById('prodPcs').value) || 0);
  document.getElementById('ppHpp').textContent = rp(c.hpp);
  document.getElementById('ppDirect').textContent = rp(c.pDirect);
  document.getElementById('ppReseller').textContent = rp(c.pReseller);
  document.getElementById('ppShopee').textContent = rp(c.pShopee);
  document.getElementById('ppTiktok').textContent = rp(c.pTiktok);
  document.getElementById('ppOmzet').textContent = rp(c.pDirect * pcs);
}

document.getElementById('prodPcs').addEventListener('input', updateProdPricePreview);

document.getElementById('saveCalcBtn').addEventListener('click', () => {
  const c = calc();
  const sizeLabel = SIZE_LABEL[packSizeEl.value] || packSizeEl.value;
  calcHistory.unshift({
    date: new Date().toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }),
    mode: calcMode === 'detail' ? 'Rinci Bahan' : 'Hitung Cepat',
    size: sizeLabel,
    pcs: c.pcs,
    totalModal: c.totalModal,
    hpp: Math.round(c.hpp),
    pDirect: c.pDirect,
    pReseller: c.pReseller,
    pShopee: c.pShopee,
    pTiktok: c.pTiktok
  });
  saveAll();
  renderAll();
  toast('Riwayat perhitungan disimpan!');
});

function getStockMap() {
  const stockMap = {};
  SIZES.forEach((s) => { stockMap[s] = 0; });
  prodLogs.forEach((p) => { stockMap[p.size] = (stockMap[p.size] || 0) + Number(p.pcs); });
  partnerLogs.forEach((p) => { stockMap[p.size] = (stockMap[p.size] || 0) - Number(p.pcs); });
  salesLogs.forEach((s) => { stockMap[s.size] = (stockMap[s.size] || 0) - Number(s.pcs); });
  return stockMap;
}

function renderAll() {
  const stockMap = getStockMap();
  let totalFinished = 0;
  document.getElementById('finishedGrid').innerHTML = SIZES.map((s) => {
    const val = Math.max(0, stockMap[s]);
    totalFinished += val;
    return `<div class="stock-tile"><small>${SIZE_LABEL[s]}</small><strong>${val} pcs</strong></div>`;
  }).join('');
  document.getElementById('stockTotalPcs').textContent = `${totalFinished} pcs`;

  document.getElementById('prodList').innerHTML = prodLogs.length === 0
    ? '<div class="empty-msg">Belum ada catatan produksi.</div>'
    : prodLogs.map((p, i) => `
      <div class="row-card">
        <div>
          <strong>+${p.pcs} pcs (${SIZE_LABEL[p.size]})</strong>
          <small>${p.date} • Kotor ${p.gross}${p.unit} / Bersih ${p.net}${p.unit}</small>
          ${p.pDirect ? `<div class="calc-hist-prices">HPP ${rp(p.hpp)} • WA ${rp(p.pDirect)} • Reseller ${rp(p.pReseller)} • Shopee ${rp(p.pShopee)} • TikTok ${rp(p.pTiktok)}</div>` : ''}
        </div>
        <button class="btn btn-danger btn-xs" onclick="delItem('prod', ${i})">Hapus</button>
      </div>`).join('');

  const histEl = document.getElementById('calcHistoryList');
  if (histEl) {
    histEl.innerHTML = calcHistory.length === 0
      ? '<div class="empty-msg">Belum ada riwayat perhitungan disimpan.</div>'
      : calcHistory.map((h, i) => `
        <div class="row-card">
          <div>
            <strong>${h.size} • ${h.pcs} pcs (${h.mode})</strong>
            <small>${h.date} • Modal ${rp(h.totalModal)} • HPP ${rp(h.hpp)}</small>
            <div class="calc-hist-prices">WA ${rp(h.pDirect)} • Reseller ${rp(h.pReseller)} • Shopee ${rp(h.pShopee)} • TikTok ${rp(h.pTiktok)}</div>
          </div>
          <button class="btn btn-danger btn-xs" onclick="delItem('calchist', ${i})">Hapus</button>
        </div>`).join('');
  }

  let totalPartnerPcs = 0;
  let partnerValue = 0;
  partnerLogs.forEach((p) => { totalPartnerPcs += Number(p.pcs); partnerValue += Number(p.pcs) * Number(p.price); });
  document.getElementById('partnerTotalPcs').textContent = `${totalPartnerPcs} pcs`;
  document.getElementById('partnerList').innerHTML = partnerLogs.length === 0
    ? '<div class="empty-msg">Belum ada pengiriman ke mitra.</div>'
    : partnerLogs.map((p, i) => `
      <div class="row-card">
        <div><strong>${p.partner}</strong><small>${p.date} • ${p.pcs} pcs (${SIZE_LABEL[p.size]})</small></div>
        <div class="row-right"><strong>${rp(p.pcs * p.price)}</strong><button class="btn btn-danger btn-xs" onclick="delItem('partner', ${i})">Hapus</button></div>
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
            if (unitPrice > prevUnit) trendHtml = ` • <span class="text-danger">▲ Naik</span>`;
            else if (unitPrice < prevUnit) trendHtml = ` • <span class="text-success">▼ Turun</span>`;
            else trendHtml = ` • <span>= Tetap</span>`;
          }
        }
        return `
      <div class="row-card">
        <div>
          <strong>${m.name}</strong>
          <small>${m.date || today} • ${m.qty} ${m.unit}${m.price > 0 ? ' • ' + rp(m.price) + ' (' + rp(unitPrice) + '/' + m.unit + ')' : ''}${trendHtml}</small>
        </div>
        <div class="row-right">
          <span class="${m.type === 'in' ? 'badge-in' : 'badge-out'}">${m.type === 'in' ? 'Masuk' : 'Keluar'}</span>
          <button class="btn btn-danger btn-xs" onclick="delItem('mat', ${i})">Hapus</button>
        </div>
      </div>`;
      }).join('');

  let cashIn = 0;
  let cashOut = 0;
  cashLogs.forEach((c) => {
    if (c.type === 'in') cashIn += Number(c.amount);
    else cashOut += Number(c.amount);
  });
  const balance = cashIn - cashOut;
  document.getElementById('cashBalance').textContent = rp(balance);
  document.getElementById('cashInTotal').textContent = rp(cashIn);
  document.getElementById('cashOutTotal').textContent = rp(cashOut);
  document.getElementById('cashList').innerHTML = cashLogs.length === 0
    ? '<div class="empty-msg">Belum ada catatan kas.</div>'
    : cashLogs.map((c, i) => `
      <div class="row-card">
        <div><strong>${c.note}</strong><small>${c.date}</small></div>
        <div class="row-right"><strong class="${c.type === 'in' ? 'text-success' : 'text-danger'}">${c.type === 'in' ? '+' : '-'}${rp(c.amount)}</strong><button class="btn btn-danger btn-xs" onclick="delItem('cash', ${i})">Hapus</button></div>
      </div>`).join('');

  let rev = 0;
  let sProfit = 0;
  let sPcs = 0;
  salesLogs.forEach((s) => {
    rev += Number(s.pcs) * Number(s.price);
    sProfit += Number(s.pcs) * (Number(s.price) - Number(s.cost));
    sPcs += Number(s.pcs);
  });
  document.getElementById('salesTotalRevenue').textContent = rp(rev);
  document.getElementById('salesTotalProfit').textContent = rp(sProfit);
  document.getElementById('salesTotalPcs').textContent = `${sPcs} pcs`;
  document.getElementById('salesList').innerHTML = salesLogs.length === 0
    ? '<div class="empty-msg">Belum ada transaksi penjualan.</div>'
    : salesLogs.map((s, i) => `
      <div class="row-card">
        <div><strong>${s.customer} (${s.pcs} pcs ${SIZE_LABEL[s.size]})</strong><small>${s.date} • Laba ${rp(s.pcs * (s.price - s.cost))}</small></div>
        <div class="row-right"><strong>${rp(s.pcs * s.price)}</strong><button class="btn btn-danger btn-xs" onclick="delItem('sales', ${i})">Hapus</button></div>
      </div>`).join('');

  const { hpp } = calc();
  const stockVal = totalFinished * hpp;
  document.getElementById('repRevenue').textContent = rp(rev);
  document.getElementById('repExpense').textContent = rp(cashOut);
  document.getElementById('repNetProfit').textContent = rp(rev - cashOut);
  document.getElementById('balCash').textContent = rp(balance);
  document.getElementById('balStockVal').textContent = rp(stockVal);
  document.getElementById('balPartnerVal').textContent = rp(partnerValue);
  document.getElementById('balTotalAssets').textContent = rp(balance + stockVal + partnerValue);

  updateSaleCustomerDropdown();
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

document.getElementById('formProd').addEventListener('submit', (e) => {
  e.preventDefault();
  const c = calc();
  const pcs = Number(document.getElementById('prodPcs').value) || 0;
  prodLogs.unshift({
    date: document.getElementById('prodDate').value,
    gross: Number(document.getElementById('prodGross').value) || 0,
    net: Number(document.getElementById('prodNet').value) || 0,
    unit: document.getElementById('prodWeightUnit').value,
    size: document.getElementById('prodSize').value,
    pcs,
    hpp: Math.round(c.hpp),
    pDirect: c.pDirect,
    pReseller: c.pReseller,
    pShopee: c.pShopee,
    pTiktok: c.pTiktok
  });
  saveAll();
  renderAll();
  closeModals();
  toast('Produksi & harga otomatis disimpan!');
});

document.getElementById('formPartner').addEventListener('submit', (e) => {
  e.preventDefault();
  partnerLogs.unshift({
    date: document.getElementById('partDate').value,
    partner: document.getElementById('partName').value.trim(),
    size: document.getElementById('partSize').value,
    pcs: Number(document.getElementById('partPcs').value) || 0,
    price: Number(document.getElementById('partPrice').value) || 0
  });
  saveAll();
  renderAll();
  closeModals();
  toast('Pengiriman mitra dicatat!');
});

document.getElementById('formMaterial').addEventListener('submit', (e) => {
  e.preventDefault();
  const date = document.getElementById('matDate').value || today;
  const name = document.getElementById('matName').value.trim();
  const type = document.getElementById('matType').value;
  const qty = Number(document.getElementById('matQty').value) || 0;
  const unit = document.getElementById('matUnit').value;
  const price = type === 'in' ? (Number(document.getElementById('matPrice').value) || 0) : 0;

  matLogs.unshift({ date, name, type, qty, unit, price });
  if (type === 'in' && price > 0) {
    cashLogs.unshift({ date, type: 'out', amount: price, note: `Beli bahan: ${name} (${qty} ${unit})` });
  }
  saveAll();
  renderAll();
  closeModals();
  e.target.reset();
  document.getElementById('matDate').value = today;
  document.getElementById('matPriceField').style.display = 'block';
  toast(price > 0 ? 'Bahan & update harga dicatat!' : 'Stok bahan dicatat!');
});

document.getElementById('formCash').addEventListener('submit', (e) => {
  e.preventDefault();
  cashLogs.unshift({
    date: document.getElementById('cashDate').value,
    type: document.getElementById('cashType').value,
    amount: Number(document.getElementById('cashAmount').value) || 0,
    note: document.getElementById('cashNote').value.trim()
  });
  saveAll();
  renderAll();
  closeModals();
  toast('Buku kas diperbarui!');
});

document.getElementById('formSale').addEventListener('submit', (e) => {
  e.preventDefault();
  const date = document.getElementById('saleDate').value;
  const selVal = document.getElementById('saleCustomerSelect').value;
  const customer = selVal === '__other__'
    ? document.getElementById('saleCustomerOther').value.trim()
    : selVal;

  if (!customer) {
    toast('Isi nama toko/pelanggan dulu.');
    return;
  }

  const size = document.getElementById('saleSize').value;
  const pcs = Number(document.getElementById('salePcs').value) || 0;
  const price = Number(document.getElementById('salePrice').value) || 0;
  const cost = Number(document.getElementById('saleCost').value) || 0;

  salesLogs.unshift({ date, customer, size, pcs, price, cost });
  cashLogs.unshift({ date, type: 'in', amount: pcs * price, note: `Jual: ${customer} (${pcs} pcs)` });
  saveAll();
  renderAll();
  closeModals();
  document.getElementById('saleCustomerOther').value = '';
  document.getElementById('saleCustomerOtherWrap').style.display = 'none';
  toast('Penjualan & kas masuk dicatat!');
});

document.getElementById('copyWaBtn').addEventListener('click', () => {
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

document.getElementById('exportExcelBtn').addEventListener('click', () => {
  if (typeof XLSX === 'undefined') { toast('Library Excel belum termuat.'); return; }
  const wb = XLSX.utils.book_new();
  const stockMap = getStockMap();

  const summarySheet = XLSX.utils.aoa_to_sheet([
    ['Laporan Pembukuan — Keripik Bayam Anisa'],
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
  const wsCash = XLSX.utils.json_to_sheet(cashLogs.map((c) => ({ Tanggal: c.date, Jenis: c.type === 'in' ? 'Masuk' : 'Keluar', Nominal: c.amount, Keterangan: c.note })));
  const wsSales = XLSX.utils.json_to_sheet(salesLogs.map((s) => ({ Tanggal: s.date, Pelanggan: s.customer, Ukuran: SIZE_LABEL[s.size], Pcs: s.pcs, Harga: s.price, Modal: s.cost, Total: s.pcs * s.price, Laba: s.pcs * (s.price - s.cost) })));
  const wsStock = XLSX.utils.json_to_sheet(SIZES.map((s) => ({ Ukuran: SIZE_LABEL[s], Stok_Pcs: Math.max(0, stockMap[s]) })));
  const wsPartner = XLSX.utils.json_to_sheet(partnerLogs.map((p) => ({ Tanggal: p.date, Mitra: p.partner, Ukuran: SIZE_LABEL[p.size], Pcs: p.pcs, Harga: p.price, Total: p.pcs * p.price })));
  const wsMat = XLSX.utils.json_to_sheet(matLogs.map((m) => ({
    Tanggal: m.date || today,
    Bahan: m.name,
    Jenis: m.type === 'in' ? 'Masuk' : 'Keluar',
    Jumlah: m.qty,
    Satuan: m.unit,
    Total_Harga: m.price || 0,
    Harga_Per_Satuan: (m.price > 0 && m.qty > 0) ? Math.round(m.price / m.qty) : 0
  })));

  XLSX.utils.book_append_sheet(wb, summarySheet, 'Ringkasan');
  XLSX.utils.book_append_sheet(wb, wsCash, 'Buku Kas');
  XLSX.utils.book_append_sheet(wb, wsSales, 'Penjualan');
  XLSX.utils.book_append_sheet(wb, wsStock, 'Stok Produk');
  XLSX.utils.book_append_sheet(wb, wsPartner, 'Stok Mitra');
  XLSX.utils.book_append_sheet(wb, wsMat, 'Bahan Baku');
  XLSX.writeFile(wb, `Pembukuan-Lengkap-KBA-${today}.xlsx`);
  toast('Excel lengkap diunduh!');
});

document.getElementById('exportPdfBtn').addEventListener('click', () => {
  if (!window.jspdf?.jsPDF) { toast('Library PDF belum termuat.'); return; }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.setFontSize(14);
  doc.text('Laporan Pembukuan — Keripik Bayam Anisa', 14, 18);
  doc.autoTable({
    startY: 26,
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
  doc.save(`Laporan-KBA-${today}.pdf`);
  toast('PDF diunduh!');
});

loadCalc();
renderIngredients();
setCalcMode(calcMode);
renderAll();
