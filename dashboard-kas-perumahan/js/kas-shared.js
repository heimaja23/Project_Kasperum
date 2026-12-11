const IURAN_KAS_PASTI = 5000;
const IURAN_SAMPAH_PASTI = 25000;
const IURAN_AGUSTUSAN_PASTI = 100000;

const daftarBulan = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const sekarang = new Date();
const bulanSekarang = daftarBulan[sekarang.getMonth()];
const tahunSekarang = sekarang.getFullYear();

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatRupiah(nominal) {
  return `Rp ${Number(nominal || 0).toLocaleString('id-ID')}`;
}

function getTodayIsoDate() {
  const y = sekarang.getFullYear();
  const m = String(sekarang.getMonth() + 1).padStart(2, '0');
  const d = String(sekarang.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getKasYear(item) {
  return String(item.tahun || tahunSekarang);
}

function getKasNominal(item) {
  return Number(item.nominal ?? IURAN_KAS_PASTI);
}

function getSampahNominal(item) {
  return Number(item.nominal ?? IURAN_SAMPAH_PASTI);
}

function getAgustusanNominal(item) {
  return Number(item.nominal ?? IURAN_AGUSTUSAN_PASTI);
}

function getBulanTahunFromDate(dateStr) {
  if (!dateStr || !dateStr.includes('-')) {
    return { bulan: bulanSekarang, tahun: String(tahunSekarang) };
  }
  const [tahunPart, bulanPart] = dateStr.split('-');
  const bulanIndex = Number(bulanPart) - 1;
  return {
    bulan: daftarBulan[bulanIndex] || bulanSekarang,
    tahun: tahunPart || String(tahunSekarang)
  };
}

function getPengeluaranYear(item) {
  return getBulanTahunFromDate(item.tanggal).tahun;
}

function formatTanggalId(dateStr) {
  if (!dateStr || !dateStr.includes('-')) return '-';
  const [tahun, bulan, tanggal] = dateStr.split('-');
  return `${tanggal}/${bulan}/${tahun}`;
}

function formatJudulPeriode(prefix, bulan, tahun) {
  if (bulan === 'Semua' && tahun === 'Semua') {
    return `${prefix}: Semua Bulan & Semua Tahun`;
  }
  if (bulan === 'Semua') {
    return `${prefix}: Semua Bulan (${tahun})`;
  }
  if (tahun === 'Semua') {
    return `${prefix}: ${bulan} (Semua Tahun)`;
  }
  return `${prefix}: ${bulan} ${tahun}`;
}

function populateYearFilter(selectEl, items, getYearFn, preferredValue) {
  const previousValue = preferredValue ?? selectEl.value ?? String(tahunSekarang);
  const yearSet = new Set([String(tahunSekarang)]);

  items.forEach((item) => {
    const y = String(getYearFn(item) || '').trim();
    if (y) yearSet.add(y);
  });

  const sortedYears = Array.from(yearSet).sort((a, b) => Number(b) - Number(a));

  selectEl.innerHTML = '';
  sortedYears.forEach((year) => {
    const opt = document.createElement('option');
    opt.value = year;
    opt.textContent = year;
    selectEl.appendChild(opt);
  });

  const allOpt = document.createElement('option');
  allOpt.value = 'Semua';
  allOpt.textContent = 'Semua Tahun';
  selectEl.appendChild(allOpt);

  if (previousValue === 'Semua' || sortedYears.includes(previousValue)) {
    selectEl.value = previousValue;
  } else {
    selectEl.value = String(tahunSekarang);
  }
}
