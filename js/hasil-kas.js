let dataKas = JSON.parse(localStorage.getItem('data_kas')) || [];
let dataPengeluaran = JSON.parse(localStorage.getItem('data_pengeluaran')) || [];

const kasTableBody = document.getElementById('kasTableBody');
const rekapBulananBody = document.getElementById('rekapBulananBody');
const filterBulan = document.getElementById('filterBulan');
const filterTahun = document.getElementById('filterTahun');
const judulTabelBulan = document.getElementById('judulTabelBulan');
const ringkasanHasilKas = document.getElementById('ringkasanHasilKas');

const judulPerBulan = document.getElementById('judulPerBulan');
const pemasukanPerBulanEl = document.getElementById('pemasukanPerBulan');
const pengeluaranPerBulanEl = document.getElementById('pengeluaranPerBulan');
const selisihPerBulanEl = document.getElementById('selisihPerBulan');

const judulPerTahun = document.getElementById('judulPerTahun');
const pemasukanPerTahunEl = document.getElementById('pemasukanPerTahun');
const pengeluaranPerTahunEl = document.getElementById('pengeluaranPerTahun');
const selisihPerTahunEl = document.getElementById('selisihPerTahun');

const totalAnggaranKasEl = document.getElementById('totalAnggaranKas');
const detailAnggaranKasEl = document.getElementById('detailAnggaranKas');
const judulRekapBulanan = document.getElementById('judulRekapBulanan');

filterBulan.value = bulanSekarang;

function getNormalizedKas() {
  return dataKas.map((item, originalIndex) => ({
    ...item,
    tahun: getKasYear(item),
    nominal: getKasNominal(item),
    originalIndex
  }));
}

function getNormalizedPengeluaran() {
  return dataPengeluaran.map((item) => {
    const { bulan, tahun } = getBulanTahunFromDate(item.tanggal);
    return {
      ...item,
      bulan,
      tahun,
      nominal: Number(item.nominal || 0)
    };
  });
}

function sumPemasukan(list) {
  return list
    .filter((item) => item.status === 'Lunas')
    .reduce((acc, item) => acc + item.nominal, 0);
}

function sumPengeluaran(list) {
  return list.reduce((acc, item) => acc + item.nominal, 0);
}

function setSignedAmount(el, amount) {
  const prefix = amount < 0 ? '-' : '';
  el.textContent = `${prefix}${formatRupiah(Math.abs(amount))}`;
  el.className = amount >= 0 ? 'text-success' : 'text-danger';
}

function renderRingkasanKeuangan(kasNormalized, pengeluaranNormalized, bulanDipilih, tahunDipilih) {
  // 1. Rekap Per Bulan (mengikuti filterBulan & filterTahun)
  const labelBulan = bulanDipilih === 'Semua' ? 'Semua Bulan' : bulanDipilih;
  const labelTahun = tahunDipilih === 'Semua' ? 'Semua Tahun' : tahunDipilih;
  judulPerBulan.textContent = `Per Bulan (${labelBulan} - ${labelTahun})`;

  const kasBulan = kasNormalized.filter((item) => {
    const cocokBulan = bulanDipilih === 'Semua' || item.bulan === bulanDipilih;
    const cocokTahun = tahunDipilih === 'Semua' || item.tahun === tahunDipilih;
    return cocokBulan && cocokTahun;
  });
  const pengBulan = pengeluaranNormalized.filter((item) => {
    const cocokBulan = bulanDipilih === 'Semua' || item.bulan === bulanDipilih;
    const cocokTahun = tahunDipilih === 'Semua' || item.tahun === tahunDipilih;
    return cocokBulan && cocokTahun;
  });

  const masukBulan = sumPemasukan(kasBulan);
  const keluarBulan = sumPengeluaran(pengBulan);
  pemasukanPerBulanEl.textContent = formatRupiah(masukBulan);
  pengeluaranPerBulanEl.textContent = formatRupiah(keluarBulan);
  setSignedAmount(selisihPerBulanEl, masukBulan - keluarBulan);

  // 2. Rekap Per Tahun (mengikuti filterTahun)
  judulPerTahun.textContent = tahunDipilih === 'Semua'
    ? 'Per Tahun (Semua Tahun)'
    : `Per Tahun (${tahunDipilih})`;

  const kasTahun = kasNormalized.filter((item) => tahunDipilih === 'Semua' || item.tahun === tahunDipilih);
  const pengTahun = pengeluaranNormalized.filter((item) => tahunDipilih === 'Semua' || item.tahun === tahunDipilih);

  const masukTahun = sumPemasukan(kasTahun);
  const keluarTahun = sumPengeluaran(pengTahun);
  pemasukanPerTahunEl.textContent = formatRupiah(masukTahun);
  pengeluaranPerTahunEl.textContent = formatRupiah(keluarTahun);
  setSignedAmount(selisihPerTahunEl, masukTahun - keluarTahun);

  // 3. Total Anggaran Kas (keseluruhan pemasukan Lunas - keseluruhan pengeluaran)
  const totalMasukSemua = sumPemasukan(kasNormalized);
  const totalKeluarSemua = sumPengeluaran(pengeluaranNormalized);
  const totalAnggaran = totalMasukSemua - totalKeluarSemua;

  const prefixAnggaran = totalAnggaran < 0 ? '-' : '';
  totalAnggaranKasEl.textContent = `${prefixAnggaran}${formatRupiah(Math.abs(totalAnggaran))}`;
  totalAnggaranKasEl.style.color = totalAnggaran >= 0 ? '#15803d' : '#b91c1c';
  detailAnggaranKasEl.textContent = `Pemasukan: ${formatRupiah(totalMasukSemua)} | Pengeluaran: ${formatRupiah(totalKeluarSemua)}`;
}

function renderRekapBulanan(kasNormalized, pengeluaranNormalized, tahunDipilih) {
  judulRekapBulanan.textContent = tahunDipilih === 'Semua'
    ? 'Rekap Pemasukan & Pengeluaran Per Bulan (Semua Tahun)'
    : `Rekap Pemasukan & Pengeluaran Per Bulan (Tahun ${tahunDipilih})`;

  rekapBulananBody.innerHTML = '';

  daftarBulan.forEach((bulan) => {
    const kasItemBulan = kasNormalized.filter(
      (item) => item.bulan === bulan && (tahunDipilih === 'Semua' || item.tahun === tahunDipilih)
    );
    const pengItemBulan = pengeluaranNormalized.filter(
      (item) => item.bulan === bulan && (tahunDipilih === 'Semua' || item.tahun === tahunDipilih)
    );

    const lunasCount = kasItemBulan.filter((item) => item.status === 'Lunas').length;
    const masuk = sumPemasukan(kasItemBulan);
    const keluar = sumPengeluaran(pengItemBulan);
    const saldo = masuk - keluar;
    const saldoClass = saldo >= 0 ? 'text-success' : 'text-danger';
    const saldoPrefix = saldo < 0 ? '-' : '';

    rekapBulananBody.innerHTML += `
      <tr>
        <td>${bulan}</td>
        <td>${lunasCount} Warga</td>
        <td class="text-success">${formatRupiah(masuk)}</td>
        <td class="text-danger">${formatRupiah(keluar)}</td>
        <td class="${saldoClass}">${saldoPrefix}${formatRupiah(Math.abs(saldo))}</td>
      </tr>
    `;
  });
}

function renderHasilKas() {
  const bulanDipilih = filterBulan.value;
  const tahunDipilih = filterTahun.value;

  const kasNormalized = getNormalizedKas();
  const pengeluaranNormalized = getNormalizedPengeluaran();

  renderRingkasanKeuangan(kasNormalized, pengeluaranNormalized, bulanDipilih, tahunDipilih);
  renderRekapBulanan(kasNormalized, pengeluaranNormalized, tahunDipilih);

  judulTabelBulan.textContent = formatJudulPeriode('Laporan Kas', bulanDipilih, tahunDipilih);
  kasTableBody.innerHTML = '';

  const dataTersaring = kasNormalized.filter((item) => {
    const cocokBulan = bulanDipilih === 'Semua' || item.bulan === bulanDipilih;
    const cocokTahun = tahunDipilih === 'Semua' || item.tahun === tahunDipilih;
    return cocokBulan && cocokTahun;
  });

  const lunasCount = dataTersaring.filter((item) => item.status === 'Lunas').length;
  const belumCount = dataTersaring.length - lunasCount;
  ringkasanHasilKas.textContent = `Lunas: ${lunasCount} | Belum: ${belumCount}`;

  if (dataTersaring.length === 0) {
    kasTableBody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 24px;">
          Belum ada data kas untuk periode yang dipilih.
        </td>
      </tr>
    `;
    return;
  }

  dataTersaring.forEach((item) => {
    const badgeClass = item.status === 'Lunas' ? 'badge-lunas' : 'badge-belum';
    const nominalDitampilkan = item.status === 'Lunas' ? formatRupiah(item.nominal) : formatRupiah(0);
    kasTableBody.innerHTML += `
      <tr>
        <td>${escapeHtml(item.noRumah)}</td>
        <td>${escapeHtml(item.nama)}</td>
        <td>${escapeHtml(item.bulan)}</td>
        <td>${escapeHtml(item.tahun)}</td>
        <td>${nominalDitampilkan}</td>
        <td><span class="badge ${badgeClass}">${escapeHtml(item.status)}</span></td>
        <td class="no-print">
          <button class="btn btn-warning" onclick="editData(${item.originalIndex})">Edit</button>
          <button class="btn btn-danger" onclick="hapusData(${item.originalIndex})">Hapus</button>
        </td>
      </tr>
    `;
  });
}

window.editData = function (originalIndex) {
  window.location.href = `kas.html?edit=${originalIndex}`;
};

window.hapusData = function (originalIndex) {
  if (confirm('Yakin ingin menghapus data kas ini?')) {
    dataKas.splice(originalIndex, 1);
    localStorage.setItem('data_kas', JSON.stringify(dataKas));
    refreshYearOptions(filterTahun.value);
    renderHasilKas();
  }
};

function refreshYearOptions(preferred) {
  const allItems = [
    ...dataKas.map((item) => ({ tahun: getKasYear(item) })),
    ...dataPengeluaran.map((item) => ({ tahun: getPengeluaranYear(item) }))
  ];
  populateYearFilter(filterTahun, allItems, (item) => item.tahun, preferred);
}

filterBulan.addEventListener('change', renderHasilKas);
filterTahun.addEventListener('change', renderHasilKas);

refreshYearOptions(String(tahunSekarang));
renderHasilKas();
