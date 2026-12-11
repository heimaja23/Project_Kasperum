let dataSampah = JSON.parse(localStorage.getItem('data_sampah') || localStorage.getItem('data_kematian') || '[]');

const sampahForm = document.getElementById('sampahForm');
const editIndexInput = document.getElementById('editIndex');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const formTitle = document.getElementById('formTitle');
const nominalInput = document.getElementById('nominal');
const tanggalInput = document.getElementById('tanggal');
const sampahFormFeedback = document.getElementById('sampahFormFeedback');

nominalInput.value = IURAN_SAMPAH_PASTI;
tanggalInput.value = getTodayIsoDate();

function resetSampahForm() {
  sampahForm.reset();
  editIndexInput.value = -1;
  submitBtn.textContent = 'Simpan Data';
  cancelEditBtn.style.display = 'none';
  formTitle.textContent = 'Input Iuran Sampah';
  nominalInput.value = IURAN_SAMPAH_PASTI;
  tanggalInput.value = getTodayIsoDate();
}

function loadEditFromQuery() {
  const params = new URLSearchParams(window.location.search);
  if (!params.has('edit')) return;

  const idx = Number(params.get('edit'));
  const item = Number.isInteger(idx) ? dataSampah[idx] : null;
  if (!item) return;

  document.getElementById('noRumah').value = item.noRumah;
  document.getElementById('namaWarga').value = item.nama;
  nominalInput.value = IURAN_SAMPAH_PASTI;
  tanggalInput.value = item.tanggal || getTodayIsoDate();

  editIndexInput.value = idx;
  submitBtn.textContent = 'Update Data';
  cancelEditBtn.style.display = 'inline-block';
  formTitle.textContent = `Edit Iuran Sampah (${item.noRumah})`;
}

cancelEditBtn.addEventListener('click', () => {
  const wasEditing = Number(editIndexInput.value) !== -1;
  resetSampahForm();
  sampahFormFeedback.style.display = 'none';
  if (wasEditing) {
    window.location.href = 'hasil-sampah.html';
  }
});

sampahForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const itemBaru = {
    noRumah: document.getElementById('noRumah').value.trim(),
    nama: document.getElementById('namaWarga').value.trim(),
    nominal: IURAN_SAMPAH_PASTI,
    tanggal: tanggalInput.value
  };

  const editIdx = Number(editIndexInput.value);
  const wasEditing = editIdx !== -1;
  if (!wasEditing) {
    dataSampah.push(itemBaru);
  } else {
    dataSampah[editIdx] = itemBaru;
  }

  localStorage.setItem('data_sampah', JSON.stringify(dataSampah));

  if (wasEditing) {
    window.location.href = 'hasil-sampah.html';
    return;
  }

  resetSampahForm();
  sampahFormFeedback.innerHTML = `Iuran sampah ${escapeHtml(itemBaru.noRumah)} (${formatRupiah(itemBaru.nominal)}) berhasil disimpan. <a href="hasil-sampah.html" style="color: var(--primary); text-decoration: underline;">Lihat Hasil Sampah</a>`;
  sampahFormFeedback.style.display = 'block';
});

loadEditFromQuery();
