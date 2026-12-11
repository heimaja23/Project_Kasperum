let dataAgustusan = JSON.parse(localStorage.getItem('data_agustusan')) || [];
let dataPengeluaranAgustusan = JSON.parse(localStorage.getItem('data_pengeluaran_agustusan')) || [];

const agustusanTableBody = document.getElementById('agustusanTableBody');
const rekapTahunanBody = document.getElementById('rekapTahunanBody');
const filterTahun = document.getElementById('filterTahun');
const judulTabelAgustusan = document.getElementById('judulTabelAgustusan');
const ringkasanHasilAgustusan = document.getElementById('ringkasanHasilAgustusan');

const judulPerTahun = document.getElementById('judulPerTahun');
const pemasukanPerTahunEl = document.getElementById('pemasukanPerTahun');
const pengeluaranPerTahunEl = document.getElementById('pengeluaranPerTahun');
const selisihPerTahunEl = document.getElementById('selisihPerTahun');

const totalAnggaranAgustusanEl = document.getElementById('totalAnggaranAgustusan');
const detailAnggaranAgustusanEl = document.getElementById('detailAnggaranAgustusan');

function getNormalizedAgustusan() {
  return dataAgustusan.map((item, originalIndex) => ({
    ...item,
    tahun: String(item.tahun || tahunSekarang),
    nominal: getAgustusanNominal(item),
    originalIndex
  }));
}

function getNormalizedPengeluaran() {
  return dataPengeluaranAgustusan.map((item) => ({
    ...item,
    tahun: getPengeluaranYear(item),
    nominal: Number(item.nominal || 0)
  }));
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

function renderRingkasanKeuangan(agustusanNormalized, pengeluaranNormalized, tahunDipilih) {
  judulPerTahun.textContent = tahunDipilih === 'Semua'
    ? 'Per Tahun (Semua Tahun)'
    : `Per Tahun (${tahunDipilih})`;

  const masukTahun = sumPemasukan(
    agustusanNormalized.filter((item) => tahunDipilih === 'Semua' || item.tahun === tahunDipilih)
  );
  const keluarTahun = sumPengeluaran(
    pengeluaranNormalized.filter((item) => tahunDipilih === 'Semua' || item.tahun === tahunDipilih)
  );

  pemasukanPerTahunEl.textContent = formatRupiah(masukTahun);
  pengeluaranPerTahunEl.textContent = formatRupiah(keluarTahun);
  setSignedAmount(selisihPerTahunEl, masukTahun - keluarTahun);

  const totalMasukSemua = sumPemasukan(agustusanNormalized);
  const totalKeluarSemua = sumPengeluaran(pengeluaranNormalized);
  const totalAnggaran = totalMasukSemua - totalKeluarSemua;

  const prefixAnggaran = totalAnggaran < 0 ? '-' : '';
  totalAnggaranAgustusanEl.textContent = `${prefixAnggaran}${formatRupiah(Math.abs(totalAnggaran))}`;
  totalAnggaranAgustusanEl.style.color = totalAnggaran >= 0 ? '#15803d' : '#b91c1c';
  detailAnggaranAgustusanEl.textContent = `Pemasukan: ${formatRupiah(totalMasukSemua)} | Pengeluaran: ${formatRupiah(totalKeluarSemua)}`;
}

function renderRekapTahunan(agustusanNormalized, pengeluaranNormalized) {
  const yearSet = new Set([String(tahunSekarang)]);
  agustusanNormalized.forEach((item) => yearSet.add(item.tahun));
  pengeluaranNormalized.forEach((item) => yearSet.add(item.tahun));
  const sortedYears = Array.from(yearSet).sort((a, b) => Number(b) - Number(a));

  rekapTahunanBody.innerHTML = '';

  sortedYears.forEach((tahun) => {
    const masukItems = agustusanNormalized.filter((item) => item.tahun === tahun);
    const keluarItems = pengeluaranNormalized.filter((item) => item.tahun === tahun);

    const lunasCount = masukItems.filter((item) => item.status === 'Lunas').length;
    const masuk = sumPemasukan(masukItems);
    const keluar = sumPengeluaran(keluarItems);
    const saldo = masuk - keluar;
    const saldoClass = saldo >= 0 ? 'text-success' : 'text-danger';
    const saldoPrefix = saldo < 0 ? '-' : '';

    rekapTahunanBody.innerHTML += `
      <tr>
        <td>${tahun}</td>
        <td>${lunasCount} Warga</td>
        <td class="text-success">${formatRupiah(masuk)}</td>
        <td class="text-danger">${formatRupiah(keluar)}</td>
        <td class="${saldoClass}">${saldoPrefix}${formatRupiah(Math.abs(saldo))}</td>
      </tr>
    `;
  });
}

function renderHasilAgustusan() {
  const tahunDipilih = filterTahun.value;

  const agustusanNormalized = getNormalizedAgustusan();
  const pengeluaranNormalized = getNormalizedPengeluaran();

  renderRingkasanKeuangan(agustusanNormalized, pengeluaranNormalized, tahunDipilih);
  renderRekapTahunan(agustusanNormalized, pengeluaranNormalized);

  judulTabelAgustusan.textContent = tahunDipilih === 'Semua'
    ? 'Daftar Iuran Agustusan: Semua Tahun'
    : `Daftar Iuran Agustusan: Tahun ${tahunDipilih}`;

  agustusanTableBody.innerHTML = '';

  const dataTersaring = agustusanNormalized.filter(
    (item) => tahunDipilih === 'Semua' || item.tahun === tahunDipilih
  );

  const lunasCount = dataTersaring.filter((item) => item.status === 'Lunas').length;
  const belumCount = dataTersaring.length - lunasCount;
  ringkasanHasilAgustusan.textContent = `Lunas: ${lunasCount} | Belum: ${belumCount}`;

  if (dataTersaring.length === 0) {
    agustusanTableBody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 24px;">
          Belum ada data iuran agustusan untuk tahun yang dipilih.
        </td>
      </tr>
    `;
    return;
  }

  dataTersaring.forEach((item) => {
    const badgeClass = item.status === 'Lunas' ? 'badge-lunas' : 'badge-belum';
    agustusanTableBody.innerHTML += `
      <tr>
        <td>${escapeHtml(item.noRumah)}</td>
        <td>${escapeHtml(item.nama)}</td>
        <td>${escapeHtml(item.tahun)}</td>
        <td>${formatRupiah(item.nominal)}</td>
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
  window.location.href = `agustusan.html?edit=${originalIndex}`;
};

window.hapusData = function (originalIndex) {
  if (confirm('Yakin ingin menghapus data iuran agustusan ini?')) {
    dataAgustusan.splice(originalIndex, 1);
    localStorage.setItem('data_agustusan', JSON.stringify(dataAgustusan));
    refreshYearOptions(filterTahun.value);
    renderHasilAgustusan();
  }
};

function refreshYearOptions(preferred) {
  const allItems = [
    ...dataAgustusan.map((item) => ({ tahun: String(item.tahun || tahunSekarang) })),
    ...dataPengeluaranAgustusan.map((item) => ({ tahun: getPengeluaranYear(item) }))
  ];
  populateYearFilter(filterTahun, allItems, (item) => item.tahun, preferred);
}

filterTahun.addEventListener('change', renderHasilAgustusan);

refreshYearOptions(String(tahunSekarang));
renderHasilAgustusan();
