/* data dummy 
   - dataBahanAjar : array bahan ajar
   - users : akun dummy
   - deliveries : data tracking berdasarkan nomor DO
*/

const dataBahanAjar = [
  { kode: "BA001", judul: "Pengantar Ilmu Komunikasi", jenis: "Buku", stok: 120, gambar: "assets/pengantar_komunikasi.jpg" },
  { kode: "BA002", judul: "Kepemimpinan", jenis: "Buku", stok: 80, gambar: "assets/kepemimpinan.jpg" },
  { kode: "BA003", judul: "Manajemen Keuangan", jenis: "Buku", stok: 60, gambar: "assets/manajemen_keuangan.jpg" },
  { kode: "BA004", judul: "Mikrobiologi", jenis: "Modul", stok: 200, gambar: "assets/mikrobiologi.jpg" },
  { kode: "BA005", judul: "Paud Perkembangan", jenis: "Modul", stok: 20, gambar: "assets/paud_perkembangan.jpeg" }
];



// user dummy untuk validasi login 
const users = [
  { email: "jaka@ut.ac.id", password: "pw123", nama: "Operator UT" },
  { email: "admin@ut.ac.id", password: "admin123", nama: "Admin UT" }
];

// data pengiriman / tracking
const deliveries = [
  {
    no: "DO20251001",
    nama: "Cristiano Ronaldo Dos Santos Aveiro",
    status: "Dalam Pengiriman", // stages: Diproses, Dikirim, Dalam Pengiriman, Tiba
    statusStage: 60, // 0-100 untuk progress bar
    ekspedisi: "JNE",
    tanggal: "2025-10-01",
    jenisPaket: "Kargo",
    total: "Rp 45.000"
  },
  {
    no: "DO20251002",
    nama: "Mesut Ozil",
    status: "Tiba",
    statusStage: 100,
    ekspedisi: "TIKI",
    tanggal: "2025-10-03",
    jenisPaket: "Reguler",
    total: "Rp 25.000"
  }
];