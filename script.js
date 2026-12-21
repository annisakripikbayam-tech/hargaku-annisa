let ingredients = JSON.parse(localStorage.getItem('kba_ingredients_single')) || [];
let historyData = JSON.parse(localStorage.getItem('kba_history_single')) || [];

const landingPage = document.getElementById('landingPage');
const dashboardPage = document.getElementById('dashboardPage');
const landingNavLinks = document.getElementById('landingNavLinks');
const navHome = document.getElementById('navHome');
const navDashboard = document.getElementById('navDashboard');
const goHomeBtn = document.getElementById('goHomeBtn');
const startBtn = document.getElementById('startBtn');
const startBtnBottom = document.getElementById('startBtnBottom');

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
const laborInput = document.getElementById('laborCost');
const overheadInput = document.getElementById('overheadCost');
const yieldInput = document.getElementById('yieldPcs');
const roundInput = document.getElementById('roundTo');
const marginRange = document.getElementById('marginRange');
const marginLabel = document.getElementById('marginLabel');
const resellerMarginInput = document.getElementById('resellerMargin');
const shopeeFeeInput = document.getElementById('shopeeFee');
const tiktokFeeInput = document.getElementById('tiktokFee');
const historyList = document.getElementById('historyList');
const toast = document.getElementById('toast');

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

excelFileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const data = new Uint8Array(event.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });

      const imported = [];
      let foundLabor = 0;
      let foundOverhead = 0;

      rows.forEach((row) => {
        if (!row || row.length < 2) return;
        const name = String(row[0] ?? '').trim();
        const rawCost = row[1];

        if (!name || rawCost === undefined || rawCost === null || rawCost === '') return;

        const cleanNumber = Number(String(rawCost).replace(/[^\d.-]/g, ''));
        if (isNaN(cleanNumber) || cleanNumber <= 0) return;

        const lower = name.toLowerCase();
        if (lower.includes('tenaga kerja') || lower.includes('upah')) {
          foundLabor += cleanNumber;
        } else if (lower.includes('gas') || lower.includes('listrik')) {
          foundOverhead += cleanNumber;
        } else {
          imported.push({
            name: name,
            qty: 1,
            unit: 'paket',
            cost: cleanNumber
          });
        }
      });

      if (imported.length === 0 && foundLabor === 0 && foundOverhead === 0) {
        showToast('Tidak ada data angka yang terbaca dari file Excel.');
        return;
      }

      ingredients = imported;
      if (foundLabor > 0) laborInput.value = foundLabor;
      if (foundOverhead > 0) overheadInput.value = foundOverhead;
      if (Number(yieldInput.value) <= 1) yieldInput.value = 50;

      saveState();
      renderIngredients();
      calculate();
      showToast(`Berhasil impor ${imported.length} bahan dari ${file.name}!`);
    } catch (err) {
      showToast('Gagal membaca file. Pastikan format .xlsx, .xls, atau .csv.');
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
  setTimeout(() => toast.classList.remove('show'), 2600);
}

function saveState() {
  localStorage.setItem('kba_ingredients_single', JSON.stringify(ingredients));
}

function resetForm() {
  form.reset();
  ingQtyInput.value = 1;
  editIndexInput.value = -1;
  submitBtn.textContent = '+ Tambah Bahan';
  cancelEditBtn.style.display = 'none';
}

function renderIngredients() {
  if (ingredients.length === 0) {
    ingredientsBody.innerHTML = '<tr><td colspan="4" class="empty-state">Belum ada bahan. Ketik di form atas atau klik "Impor File Excel / CSV".</td></tr>';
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
  const labor = Number(laborInput.value) || 0;
  const overhead = Number(overheadInput.value) || 0;
  const yieldPcs = Math.max(1, Number(yieldInput.value) || 1);
  const roundStep = Math.max(1, Number(roundInput.value) || 500);

  const directMargin = Number(marginRange.value) || 0;
  const resellerMargin = Number(resellerMarginInput.value) || 0;
  const shopeeFee = Math.min(90, Math.max(0, Number(shopeeFeeInput.value) || 0));
  const tiktokFee = Math.min(90, Math.max(0, Number(tiktokFeeInput.value) || 0));

  marginLabel.textContent = `${directMargin}%`;

  const totalModal = totalIngredients + labor + overhead;
  const hppPerUnit = totalModal / yieldPcs;

  const rawDirect = hppPerUnit * (1 + directMargin / 100);
  const priceDirect = roundUp(rawDirect, roundStep);
  const profitDirect = priceDirect > 0 ? priceDirect - hppPerUnit : 0;

  const priceReseller = roundUp(hppPerUnit * (1 + resellerMargin / 100), roundStep);
  const profitReseller = priceReseller > 0 ? priceReseller - hppPerUnit : 0;

  const priceShopee = roundUp(rawDirect / (1 - shopeeFee / 100), roundStep);
  const priceTiktok = roundUp(rawDirect / (1 - tiktokFee / 100), roundStep);

  const bepUnits = priceDirect > 0 ? Math.ceil(totalModal / priceDirect) : 0;

  document.getElementById('totalIngredients').textContent = formatRp(totalIngredients);
  document.getElementById('totalModalText').textContent = formatRp(totalModal);
  document.getElementById('hppPerUnit').textContent = formatRp(hppPerUnit);
  document.getElementById('bepUnits').textContent = `${bepUnits} bks`;

  document.getElementById('priceDirect').textContent = formatRp(priceDirect);
  document.getElementById('profitDirect').textContent = `Untung bersih: ${formatRp(profitDirect)} / bks`;

  document.getElementById('priceReseller').textContent = formatRp(priceReseller);
  document.getElementById('profitReseller').textContent = `Untung: ${formatRp(profitReseller)} / bks`;

  document.getElementById('priceShopee').textContent = formatRp(priceShopee);
  document.getElementById('noteShopee').textContent = `Sudah termasuk admin ${shopeeFee}%`;

  document.getElementById('priceTiktok').textContent = formatRp(priceTiktok);
  document.getElementById('noteTiktok').textContent = `Sudah termasuk admin ${tiktokFee}%`;

  return {
    totalModal,
    hppPerUnit,
    yieldPcs,
    priceDirect,
    priceReseller,
    priceShopee,
    priceTiktok,
    shopeeFee,
    tiktokFee,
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
        <div class="history-meta">${h.date} • Reseller ${formatRp(h.priceReseller)} • HPP ${formatRp(h.hppPerUnit)}</div>
      </div>
    </div>
  `).join('');
}

const realtimeInputs = [
  laborInput,
  overheadInput,
  yieldInput,
  roundInput,
  marginRange,
  resellerMarginInput,
  shopeeFeeInput,
  tiktokFeeInput
];

realtimeInputs.forEach((el) => {
  el.addEventListener('input', calculate);
  el.addEventListener('change', calculate);
});

document.getElementById('saveHistoryBtn').addEventListener('click', () => {
  const res = calculate();
  if (res.totalModal <= 0) {
    showToast('Masukkan minimal satu bahan dulu.');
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
    `• *Harga Langsung (WA/Offline): ${formatRp(res.priceDirect)}*\n` +
    `• *Harga Reseller: ${formatRp(res.priceReseller)}*\n` +
    `• *Harga Shopee (admin ${res.shopeeFee}%): ${formatRp(res.priceShopee)}*\n` +
    `• *Harga TikTok (admin ${res.tiktokFee}%): ${formatRp(res.priceTiktok)}*\n` +
    `• Balik Modal (Offline): ${res.bepUnits} bungkus`;

  navigator.clipboard.writeText(text).then(() => {
    showToast('Daftar harga disalin untuk WhatsApp!');
  });
});

renderIngredients();
calculate();
renderHistory();