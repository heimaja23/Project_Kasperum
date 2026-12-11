let dataSampah = JSON.parse(localStorage.getItem('data_sampah') || localStorage.getItem('data_kematian') || '[]');
let dataPengeluaranSampah = JSON.parse(localStorage.getItem('data_pengeluaran_sampah')) || [];

const sampahTableBody = document.getElementById('sampahTableBody');
const rekapBulananBody = document.getElementById('rekapBulananBody');
const filterBulan = document.getElementById('filterBulan');
const filterTahun = document.getElementById('filterTahun');
const judulTabelSampah = document.getElementById('judulTabelSampah');
const ringkasanHasilSampah = document.getElementById('ringkasanHasilSampah');

const judulPerBulan = document.getElementById('judulPerBulan');
const pemasukanPerBulanEl = document.getElementById('pemasukanPerBulan');
const pengeluaranPerBulanEl = document.getElementById('pengeluaranPerBulan');
const selisihPerBulanEl = document.getElementById('selisihPerBulan');

const judulPerTahun = document.getElementById('judulPerTahun');
const pemasukanPerTahunEl = document.getElementById('pemasukanPerTahun');
const pengeluaranPerTahunEl = document.getElementById('pengeluaranPerTahun');
const selisihPerTahunEl = document.getElementById('selisihPerTahun');

const totalAnggaranSampahEl = document.getElementById('totalAnggaranSampah');
const detailAnggaranSampahEl = document.getElementById('detailAnggaranSampah');
const judulRekapBulanan = document.getElementById('judulRekapBulanan');

filterBulan.value = bulanSekarang;

function normalizeByDate(items, getNominalFn, includeIndex = false) {
  return items.map((item, originalIndex) => {
    const { bulan, tahun } = getBulanTahunFromDate(item.tanggal);
    const normalized = {
      ...item,
      bulan,
      tahun,
      nominal: getNominalFn(item)
    };
    if (includeIndex) normalized.originalIndex = originalIndex;
    return normalized;
  });
}

function sumNominal(list) {
  return list.reduce((acc, item) => acc + item.nominal, 0);
}

function setSignedAmount(el, amount) {
  const prefix = amount < 0 ? '-' : '';
  el.textContent = `${prefix}${formatRupiah(Math.abs(amount))}`;
  el.className = amount >= 0 ? 'text-success' : 'text-danger';
}

function renderRingkasanKeuangan(sampahNormalized, pengeluaranNormalized, bulanDipilih, tahunDipilih) {
  const labelBulan = bulanDipilih === 'Semua' ? 'Semua Bulan' : bulanDipilih;
  const labelTahun = tahunDipilih === 'Semua' ? 'Semua Tahun' : tahunDipilih;
  judulPerBulan.textContent = `Per Bulan (${labelBulan} - ${labelTahun})`;

  const masukBulan = sumNominal(sampahNormalized.filter((item) => {
    const cocokBulan = bulanDipilih === 'Semua' || item.bulan === bulanDipilih;
    const cocokTahun = tahunDipilih === 'Semua' || item.tahun === tahunDipilih;
    return cocokBulan && cocokTahun;
  }));
  const keluarBulan = sumNominal(pengeluaranNormalized.filter((item) => {
    const cocokBulan = bulanDipilih === 'Semua' || item.bulan === bulanDipilih;
    const cocokTahun = tahunDipilih === 'Semua' || item.tahun === tahunDipilih;
    return cocokBulan && cocokTahun;
  }));

  pemasukanPerBulanEl.textContent = formatRupiah(masukBulan);
  pengeluaranPerBulanEl.textContent = formatRupiah(keluarBulan);
  setSignedAmount(selisihPerBulanEl, masukBulan - keluarBulan);

  judulPerTahun.textContent = tahunDipilih === 'Semua'
    ? 'Per Tahun (Semua Tahun)'
    : `Per Tahun (${tahunDipilih})`;

  const masukTahun = sumNominal(sampahNormalized.filter((item) => tahunDipilih === 'Semua' || item.tahun === tahunDipilih));
  const keluarTahun = sumNominal(pengeluaranNormalized.filter((item) => tahunDipilih === 'Semua' || item.tahun === tahunDipilih));

  pemasukanPerTahunEl.textContent = formatRupiah(masukTahun);
  pengeluaranPerTahunEl.textContent = formatRupiah(keluarTahun);
  setSignedAmount(selisihPerTahunEl, masukTahun - keluarTahun);

  const totalMasukSemua = sumNominal(sampahNormalized);
  const totalKeluarSemua = sumNominal(pengeluaranNormalized);
  const totalAnggaran = totalMasukSemua - totalKeluarSemua;

  const prefixAnggaran = totalAnggaran < 0 ? '-' : '';
  totalAnggaranSampahEl.textContent = `${prefixAnggaran}${formatRupiah(Math.abs(totalAnggaran))}`;
  totalAnggaranSampahEl.style.color = totalAnggaran >= 0 ? '#15803d' : '#b91c1c';
  detailAnggaranSampahEl.textContent = `Pemasukan: ${formatRupiah(totalMasukSemua)} | Pengeluaran: ${formatRupiah(totalKeluarSemua)}`;
}

function renderRekapBulanan(sampahNormalized, pengeluaranNormalized, tahunDipilih) {
  judulRekapBulanan.textContent = tahunDipilih === 'Semua'
    ? 'Rekap Pemasukan & Pengeluaran Per Bulan (Semua Tahun)'
    : `Rekap Pemasukan & Pengeluaran Per Bulan (Tahun ${tahunDipilih})`;

  rekapBulananBody.innerHTML = '';

  daftarBulan.forEach((bulan) => {
    const masukItems = sampahNormalized.filter(
      (item) => item.bulan === bulan && (tahunDipilih === 'Semua' || item.tahun === tahunDipilih)
    );
    const keluarItems = pengeluaranNormalized.filter(
      (item) => item.bulan === bulan && (tahunDipilih === 'Semua' || item.tahun === tahunDipilih)
    );

    const masuk = sumNominal(masukItems);
    const keluar = sumNominal(keluarItems);
    const saldo = masuk - keluar;
    const saldoClass = saldo >= 0 ? 'text-success' : 'text-danger';
    const saldoPrefix = saldo < 0 ? '-' : '';

    rekapBulananBody.innerHTML += `
      <tr>
        <td>${bulan}</td>
        <td>${masukItems.length} Transaksi</td>
        <td class="text-success">${formatRupiah(masuk)}</td>
        <td class="text-danger">${formatRupiah(keluar)}</td>
        <td class="${saldoClass}">${saldoPrefix}${formatRupiah(Math.abs(saldo))}</td>
      </tr>
    `;
  });
}

function renderHasilSampah() {
  const bulanDipilih = filterBulan.value;
  const tahunDipilih = filterTahun.value;

  const sampahNormalized = normalizeByDate(dataSampah, getSampahNominal, true);
  const pengeluaranNormalized = normalizeByDate(dataPengeluaranSampah, (item) => Number(item.nominal || 0));

  renderRingkasanKeuangan(sampahNormalized, pengeluaranNormalized, bulanDipilih, tahunDipilih);
  renderRekapBulanan(sampahNormalized, pengeluaranNormalized, tahunDipilih);

  judulTabelSampah.textContent = formatJudulPeriode('Riwayat Iuran Sampah', bulanDipilih, tahunDipilih);
  sampahTableBody.innerHTML = '';

  const dataTersaring = sampahNormalized
    .filter((item) => {
      const cocokBulan = bulanDipilih === 'Semua' || item.bulan === bulanDipilih;
      const cocokTahun = tahunDipilih === 'Semua' || item.tahun === tahunDipilih;
      return cocokBulan && cocokTahun;
    })
    .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));

  ringkasanHasilSampah.textContent = `${dataTersaring.length} Transaksi`;

  if (dataTersaring.length === 0) {
    sampahTableBody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 24px;">
          Belum ada data iuran sampah untuk periode yang dipilih.
        </td>
      </tr>
    `;
    return;
  }

  dataTersaring.forEach((item) => {
    sampahTableBody.innerHTML += `
      <tr>
        <td>${escapeHtml(item.noRumah)}</td>
        <td>${escapeHtml(item.nama)}</td>
        <td>${formatRupiah(item.nominal)}</td>
        <td>${formatTanggalId(item.tanggal)}</td>
        <td class="no-print">
          <button class="btn btn-warning" onclick="editData(${item.originalIndex})">Edit</button>
          <button class="btn btn-danger" onclick="hapusData(${item.originalIndex})">Hapus</button>
        </td>
      </tr>
    `;
  });
}

window.editData = function (originalIndex) {
  window.location.href = `sampah.html?edit=${originalIndex}`;
};

window.hapusData = function (originalIndex) {
  if (confirm('Yakin ingin menghapus data iuran sampah ini?')) {
    dataSampah.splice(originalIndex, 1);
    localStorage.setItem('data_sampah', JSON.stringify(dataSampah));
    refreshYearOptions(filterTahun.value);
    renderHasilSampah();
  }
};

function refreshYearOptions(preferred) {
  const allItems = [
    ...dataSampah.map((item) => ({ tahun: getBulanTahunFromDate(item.tanggal).tahun })),
    ...dataPengeluaranSampah.map((item) => ({ tahun: getPengeluaranYear(item) }))
  ];
  populateYearFilter(filterTahun, allItems, (item) => item.tahun, preferred);
}

filterBulan.addEventListener('change', renderHasilSampah);
filterTahun.addEventListener('change', renderHasilSampah);

refreshYearOptions(String(tahunSekarang));
renderHasilSampah();
