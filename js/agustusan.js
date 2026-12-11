let dataAgustusan = JSON.parse(localStorage.getItem('data_agustusan')) || [];

const agustusanForm = document.getElementById('agustusanForm');
const editIndexInput = document.getElementById('editIndex');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const formTitle = document.getElementById('formTitle');
const tahunInput = document.getElementById('tahun');
const nominalInput = document.getElementById('nominal');
const agustusanFormFeedback = document.getElementById('agustusanFormFeedback');

tahunInput.value = tahunSekarang;
nominalInput.value = IURAN_AGUSTUSAN_PASTI;

function resetAgustusanForm() {
  agustusanForm.reset();
  editIndexInput.value = -1;
  submitBtn.textContent = 'Simpan';
  cancelEditBtn.style.display = 'none';
  formTitle.textContent = 'Input Iuran Agustusan';
  tahunInput.value = tahunSekarang;
  nominalInput.value = IURAN_AGUSTUSAN_PASTI;
}

function loadEditFromQuery() {
  const params = new URLSearchParams(window.location.search);
  if (!params.has('edit')) return;

  const idx = Number(params.get('edit'));
  const item = Number.isInteger(idx) ? dataAgustusan[idx] : null;
  if (!item) return;

  const tahunItem = String(item.tahun || tahunSekarang);
  document.getElementById('noRumah').value = item.noRumah;
  document.getElementById('namaWarga').value = item.nama;
  tahunInput.value = tahunItem;
  nominalInput.value = IURAN_AGUSTUSAN_PASTI;
  document.getElementById('status').value = item.status;

  editIndexInput.value = idx;
  submitBtn.textContent = 'Update Data';
  cancelEditBtn.style.display = 'inline-block';
  formTitle.textContent = `Edit Iuran Agustusan (${item.noRumah} - ${tahunItem})`;
}

cancelEditBtn.addEventListener('click', () => {
  const wasEditing = Number(editIndexInput.value) !== -1;
  resetAgustusanForm();
  agustusanFormFeedback.style.display = 'none';
  if (wasEditing) {
    window.location.href = 'hasil-agustusan.html';
  }
});

agustusanForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const tahunVal = String(tahunInput.value).trim() || String(tahunSekarang);

  const itemBaru = {
    noRumah: document.getElementById('noRumah').value.trim(),
    nama: document.getElementById('namaWarga').value.trim(),
    tahun: tahunVal,
    nominal: IURAN_AGUSTUSAN_PASTI,
    status: document.getElementById('status').value
  };

  const editIdx = Number(editIndexInput.value);
  const wasEditing = editIdx !== -1;
  if (!wasEditing) {
    dataAgustusan.push(itemBaru);
  } else {
    dataAgustusan[editIdx] = itemBaru;
  }

  localStorage.setItem('data_agustusan', JSON.stringify(dataAgustusan));

  if (wasEditing) {
    window.location.href = 'hasil-agustusan.html';
    return;
  }

  resetAgustusanForm();
  tahunInput.value = tahunVal;
  agustusanFormFeedback.innerHTML = `Iuran Agustusan ${escapeHtml(itemBaru.noRumah)} (${escapeHtml(itemBaru.tahun)} - ${formatRupiah(itemBaru.nominal)}) berhasil disimpan. <a href="hasil-agustusan.html" style="color: var(--primary); text-decoration: underline;">Lihat Hasil Agustusan</a>`;
  agustusanFormFeedback.style.display = 'block';
});

loadEditFromQuery();
