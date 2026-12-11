const pengeluaranForm = document.getElementById('pengeluaranForm');
const storageKey = pengeluaranForm.dataset.storageKey || 'data_pengeluaran';
const reportPrefix = pengeluaranForm.dataset.reportPrefix || 'Laporan Pengeluaran Kas';

let dataPengeluaran = JSON.parse(localStorage.getItem(storageKey)) || [];

const pengeluaranTableBody = document.getElementById('pengeluaranTableBody');
const editPengeluaranIndexInput = document.getElementById('editPengeluaranIndex');
const submitPengeluaranBtn = document.getElementById('submitPengeluaranBtn');
const cancelPengeluaranBtn = document.getElementById('cancelPengeluaranBtn');
const formPengeluaranTitle = document.getElementById('formPengeluaranTitle');
const tanggalPengeluaranInput = document.getElementById('tanggalPengeluaran');
const kategoriPengeluaranInput = document.getElementById('kategoriPengeluaran');
const keteranganPengeluaranInput = document.getElementById('keteranganPengeluaran');
const nominalPengeluaranInput = document.getElementById('nominalPengeluaran');
const filterBulanPengeluaran = document.getElementById('filterBulanPengeluaran');
const filterTahunPengeluaran = document.getElementById('filterTahunPengeluaran');
const judulTabelPengeluaran = document.getElementById('judulTabelPengeluaran');
const totalPengeluaranPeriode = document.getElementById('totalPengeluaranPeriode');

tanggalPengeluaranInput.value = getTodayIsoDate();
filterBulanPengeluaran.value = bulanSekarang;

function resetPengeluaranForm() {
  pengeluaranForm.reset();
  editPengeluaranIndexInput.value = -1;
  submitPengeluaranBtn.textContent = 'Simpan Pengeluaran';
  cancelPengeluaranBtn.style.display = 'none';
  formPengeluaranTitle.textContent = 'Input Pengeluaran';
  tanggalPengeluaranInput.value = getTodayIsoDate();
}

function renderPengeluaranTable() {
  const bulanDipilih = filterBulanPengeluaran.value;
  const tahunDipilih = filterTahunPengeluaran.value;

  judulTabelPengeluaran.textContent = formatJudulPeriode(reportPrefix, bulanDipilih, tahunDipilih);
  pengeluaranTableBody.innerHTML = '';

  const dataTersaring = dataPengeluaran
    .map((item, originalIndex) => {
      const { bulan, tahun } = getBulanTahunFromDate(item.tanggal);
      return { ...item, bulan, tahun, originalIndex };
    })
    .filter((item) => {
      const cocokBulan = bulanDipilih === 'Semua' || item.bulan === bulanDipilih;
      const cocokTahun = tahunDipilih === 'Semua' || item.tahun === tahunDipilih;
      return cocokBulan && cocokTahun;
    })
    .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));

  const totalNominal = dataTersaring.reduce((acc, item) => acc + Number(item.nominal || 0), 0);
  totalPengeluaranPeriode.textContent = `Total: ${formatRupiah(totalNominal)}`;

  if (dataTersaring.length === 0) {
    pengeluaranTableBody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 24px;">
          Belum ada data pengeluaran untuk periode yang dipilih.
        </td>
      </tr>
    `;
    return;
  }

  dataTersaring.forEach((item) => {
    pengeluaranTableBody.innerHTML += `
      <tr>
        <td>${formatTanggalId(item.tanggal)}</td>
        <td>${escapeHtml(item.kategori)}</td>
        <td>${escapeHtml(item.keterangan)}</td>
        <td>${formatRupiah(item.nominal)}</td>
        <td class="no-print">
          <button class="btn btn-warning" onclick="editPengeluaran(${item.originalIndex})">Edit</button>
          <button class="btn btn-danger" onclick="hapusPengeluaran(${item.originalIndex})">Hapus</button>
        </td>
      </tr>
    `;
  });
}

filterBulanPengeluaran.addEventListener('change', renderPengeluaranTable);
filterTahunPengeluaran.addEventListener('change', renderPengeluaranTable);
cancelPengeluaranBtn.addEventListener('click', resetPengeluaranForm);

pengeluaranForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const tanggalInput = tanggalPengeluaranInput.value;
  const { bulan, tahun } = getBulanTahunFromDate(tanggalInput);

  const itemBaru = {
    tanggal: tanggalInput,
    kategori: kategoriPengeluaranInput.value,
    keterangan: keteranganPengeluaranInput.value.trim(),
    nominal: Number(nominalPengeluaranInput.value)
  };

  const editIdx = Number(editPengeluaranIndexInput.value);
  if (editIdx === -1) {
    dataPengeluaran.push(itemBaru);
  } else {
    dataPengeluaran[editIdx] = itemBaru;
  }

  localStorage.setItem(storageKey, JSON.stringify(dataPengeluaran));

  if (filterBulanPengeluaran.value !== 'Semua') {
    filterBulanPengeluaran.value = bulan;
  }
  const targetYearFilter = filterTahunPengeluaran.value !== 'Semua' ? tahun : 'Semua';
  populateYearFilter(filterTahunPengeluaran, dataPengeluaran, getPengeluaranYear, targetYearFilter);

  resetPengeluaranForm();
  renderPengeluaranTable();
});

window.editPengeluaran = function (originalIndex) {
  const item = dataPengeluaran[originalIndex];
  if (!item) return;

  tanggalPengeluaranInput.value = item.tanggal;
  kategoriPengeluaranInput.value = item.kategori;
  keteranganPengeluaranInput.value = item.keterangan;
  nominalPengeluaranInput.value = item.nominal;

  editPengeluaranIndexInput.value = originalIndex;
  submitPengeluaranBtn.textContent = 'Update Pengeluaran';
  cancelPengeluaranBtn.style.display = 'inline-block';
  formPengeluaranTitle.textContent = `Edit Pengeluaran (${formatTanggalId(item.tanggal)})`;
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.hapusPengeluaran = function (originalIndex) {
  if (confirm('Yakin ingin menghapus data pengeluaran ini?')) {
    dataPengeluaran.splice(originalIndex, 1);
    localStorage.setItem(storageKey, JSON.stringify(dataPengeluaran));
    populateYearFilter(filterTahunPengeluaran, dataPengeluaran, getPengeluaranYear);
    if (Number(editPengeluaranIndexInput.value) === originalIndex) {
      resetPengeluaranForm();
    }
    renderPengeluaranTable();
  }
};

populateYearFilter(filterTahunPengeluaran, dataPengeluaran, getPengeluaranYear, String(tahunSekarang));
renderPengeluaranTable();
