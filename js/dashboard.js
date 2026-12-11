document.addEventListener('DOMContentLoaded', () => {
  const dataKas = JSON.parse(localStorage.getItem('data_kas')) || [];
  const dataPengeluaran = JSON.parse(localStorage.getItem('data_pengeluaran')) || [];
  const dataSampah = JSON.parse(localStorage.getItem('data_sampah') || localStorage.getItem('data_kematian') || '[]');
  const dataAgustusan = JSON.parse(localStorage.getItem('data_agustusan')) || [];

  const tahunIni = String(new Date().getFullYear());

  const allLunasKas = dataKas.filter((item) => item.status === 'Lunas');
  const sumKas = allLunasKas.reduce((acc, item) => acc + Number(item.nominal ?? 5000), 0);
  document.getElementById('totalKas').textContent = `Rp ${sumKas.toLocaleString('id-ID')}`;
  document.getElementById('detailTotalKas').textContent = `${allLunasKas.length} Transaksi Lunas`;

  const lunasList = allLunasKas.filter((item) => {
    const tahunItem = String(item.tahun || tahunIni);
    return tahunItem === tahunIni;
  });

  const sumPengeluaran = dataPengeluaran
    .filter((item) => item.tanggal && item.tanggal.startsWith(`${tahunIni}-`))
    .reduce((acc, item) => acc + Number(item.nominal || 0), 0);
  const pengeluaranEl = document.getElementById('totalPengeluaranKas');
  if (pengeluaranEl) {
    pengeluaranEl.textContent = `Rp ${sumPengeluaran.toLocaleString('id-ID')}`;
  }

  const sumSampah = dataSampah.reduce((acc, item) => acc + Number(item.nominal ?? 25000), 0);
  document.getElementById('totalSampah').textContent = `Rp ${sumSampah.toLocaleString('id-ID')}`;

  const sumAgustusan = dataAgustusan
    .filter(item => item.status === 'Lunas')
    .reduce((acc, item) => acc + Number(item.nominal ?? 100000), 0);
  document.getElementById('totalAgustusan').textContent = `Rp ${sumAgustusan.toLocaleString('id-ID')}`;

  const bulanList = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const jumlahPerBulan = bulanList.map(bulan => {
    return lunasList.filter(item => item.bulan === bulan).length;
  });

  const ctx = document.getElementById('kasChart').getContext('2d');
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: bulanList,
      datasets: [{
        label: 'Jumlah Rumah Lunas Kas',
        data: jumlahPerBulan,
        backgroundColor: '#2563eb',
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: { beginAtZero: true, ticks: { stepSize: 1 } }
      }
    }
  });
});
