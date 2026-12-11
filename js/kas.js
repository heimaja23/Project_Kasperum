let dataKas = JSON.parse(localStorage.getItem('data_kas')) || [];

const kasForm = document.getElementById('kasForm');
const editIndexInput = document.getElementById('editIndex');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const formTitle = document.getElementById('formTitle');
const bulanKasInput = document.getElementById('bulanKas');
const tahunKasInput = document.getElementById('tahunKas');
const nominalKasInput = document.getElementById('nominalKas');
const kasFormFeedback = document.getElementById('kasFormFeedback');

bulanKasInput.value = bulanSekarang;
tahunKasInput.value = tahunSekarang;
nominalKasInput.value = IURAN_KAS_PASTI;

function resetKasForm() {
  kasForm.reset();
  editIndexInput.value = -1;
  submitBtn.textContent = 'Simpan Data';
  cancelEditBtn.style.display = 'none';
  formTitle.textContent = 'Input Data Kas';
  bulanKasInput.value = bulanSekarang;
  tahunKasInput.value = tahunSekarang;
  nominalKasInput.value = IURAN_KAS_PASTI;
}

function loadEditFromQuery() {
  const params = new URLSearchParams(window.location.search);
  if (!params.has('edit')) return;

  const idx = Number(params.get('edit'));
  const item = Number.isInteger(idx) ? dataKas[idx] : null;
  if (!item) return;

  const tahunItem = getKasYear(item);
  document.getElementById('noRumah').value = item.noRumah;
  document.getElementById('namaWarga').value = item.nama;
  bulanKasInput.value = item.bulan;
  tahunKasInput.value = tahunItem;
  nominalKasInput.value = IURAN_KAS_PASTI;
  document.getElementById('statusKas').value = item.status;

  editIndexInput.value = idx;
  submitBtn.textContent = 'Update Data';
  cancelEditBtn.style.display = 'inline-block';
  formTitle.textContent = `Edit Data Kas (${item.noRumah} - ${item.bulan} ${tahunItem})`;
}

cancelEditBtn.addEventListener('click', () => {
  const wasEditing = Number(editIndexInput.value) !== -1;
  resetKasForm();
  kasFormFeedback.style.display = 'none';
  if (wasEditing) {
    window.location.href = 'hasil-kas.html';
  }
});

kasForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const bulanInput = bulanKasInput.value;
  const tahunInput = String(tahunKasInput.value).trim() || String(tahunSekarang);

  const itemBaru = {
    noRumah: document.getElementById('noRumah').value.trim(),
    nama: document.getElementById('namaWarga').value.trim(),
    bulan: bulanInput,
    tahun: tahunInput,
    nominal: IURAN_KAS_PASTI,
    status: document.getElementById('statusKas').value
  };

  const editIdx = Number(editIndexInput.value);
  const wasEditing = editIdx !== -1;
  if (!wasEditing) {
    dataKas.push(itemBaru);
  } else {
    dataKas[editIdx] = itemBaru;
  }

  localStorage.setItem('data_kas', JSON.stringify(dataKas));

  if (wasEditing) {
    window.location.href = 'hasil-kas.html';
    return;
  }

  resetKasForm();
  bulanKasInput.value = bulanInput;
  tahunKasInput.value = tahunInput;
  kasFormFeedback.innerHTML = `Data kas ${escapeHtml(itemBaru.noRumah)} (${escapeHtml(itemBaru.bulan)} ${escapeHtml(itemBaru.tahun)} - ${formatRupiah(IURAN_KAS_PASTI)}) berhasil disimpan. <a href="hasil-kas.html" style="color: var(--primary); text-decoration: underline;">Lihat Hasil Kas</a>`;
  kasFormFeedback.style.display = 'block';
});

loadEditFromQuery();
