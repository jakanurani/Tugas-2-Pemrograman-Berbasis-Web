var app = new Vue({
  el: '#app',
  data: {
    // Data dari dataBahanAjar.js
    pengirimanList: [
      { kode: "REG", nama: "Reguler (3-5 hari)" },
      { kode: "EXP", nama: "Ekspres (1-2 hari)" }
    ],
    paket: [
      { kode: "PAKET-UT-001", nama: "PAKET IPS Dasar", isi: ["EKMA4116","EKMA4115"], harga: 120000 },
      { kode: "PAKET-UT-002", nama: "PAKET IPA Dasar", isi: ["BIOL4201","FISIP4001"], harga: 140000 }
    ],
    tracking: {
      "DO2025-0001": {
        nim: "123456789",
        nama: "Rina Wulandari",
        status: "Dalam Perjalanan",
        ekspedisi: "JNE",
        tanggalKirim: "2025-08-25",
        paket: "PAKET-UT-001",
        total: 120000,
        perjalanan: [
          { waktu: "2025-08-25 10:12:20", keterangan: "Penerimaan di Loket: TANGSEL" },
          { waktu: "2025-08-25 14:07:56", keterangan: "Tiba di Hub: JAKSEL" },
          { waktu: "2025-08-26 08:44:01", keterangan: "Diteruskan ke Kantor Tujuan" }
        ]
      }
    },

    // Form states
    showAddForm: false,
    formData: {
      nim: '',
      nama: '',
      ekspedisi: '',
      paket: '',
      tanggalKirim: '',
    },
    errors: {},

    // Detail modal states
    showDetailModal: false,
    detailNomorDO: '',
    detailData: null
  },

  computed: {
    // Generate nomor DO baru otomatis
    nomorDOBaru() {
      const tahun = new Date().getFullYear();
      const existingDOs = Object.keys(this.tracking);
      
      if (existingDOs.length === 0) {
        return `DO${tahun}-0001`;
      }

      // Ambil nomor sequence terakhir
      const lastDO = existingDOs[existingDOs.length - 1];
      const lastSeq = parseInt(lastDO.split('-')[1]);
      const newSeq = (lastSeq + 1).toString().padStart(4, '0');
      
      return `DO${tahun}-${newSeq}`;
    },

    // Detail paket yang dipilih
    selectedPaketDetail() {
      if (this.formData.paket) {
        return this.paket.find(p => p.kode === this.formData.paket);
      }
      return null;
    },

    // Total harga dari paket yang dipilih
    totalHargaPaket() {
      if (this.selectedPaketDetail) {
        return this.selectedPaketDetail.harga;
      }
      return 0;
    },

    // Hitung total DO
    totalDeliveryOrder() {
      return Object.keys(this.tracking).length;
    }
  },

  watch: {
    // Watcher 1: Monitor perubahan paket untuk menampilkan detail
    'formData.paket'(newVal, oldVal) {
      if (newVal && newVal !== oldVal) {
        const paketDetail = this.paket.find(p => p.kode === newVal);
        if (paketDetail) {
          console.log('📦 Paket dipilih:', paketDetail.nama);
          console.log('💰 Total harga:', this.formatRupiah(paketDetail.harga));
        }
      }
    },

    // Watcher 2: Monitor perubahan tracking untuk update statistik
    tracking: {
      handler(newTracking) {
        const total = Object.keys(newTracking).length;
        const dalamPerjalanan = Object.values(newTracking).filter(
          item => item.status === 'Dalam Perjalanan'
        ).length;
        const terkirim = Object.values(newTracking).filter(
          item => item.status === 'Terkirim'
        ).length;

        console.log('📊 Statistik DO:');
        console.log(`- Total DO: ${total}`);
        console.log(`- Dalam Perjalanan: ${dalamPerjalanan}`);
        console.log(`- Terkirim: ${terkirim}`);
      },
      deep: true
    },

    // Watcher 3: Auto-set tanggal kirim ke hari ini jika kosong
    showAddForm(newVal) {
      if (newVal && !this.formData.tanggalKirim) {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        this.formData.tanggalKirim = `${yyyy}-${mm}-${dd}`;
      }
    }
  },

  methods: {
    // Format rupiah
    formatRupiah(angka) {
      return 'Rp ' + angka.toLocaleString('id-ID');
    },

    // Format tanggal
    formatTanggal(tanggal) {
      const date = new Date(tanggal);
      const options = { year: 'numeric', month: 'long', day: 'numeric' };
      return date.toLocaleDateString('id-ID', options);
    },

    // Get status class for styling
    getStatusClass(status) {
      if (status === 'Terkirim') return 'terkirim';
      if (status === 'Dalam Perjalanan') return 'perjalanan';
      if (status === 'Diproses') return 'diproses';
      return 'default';
    },

    // Toggle form tambah
    toggleAddForm() {
      this.showAddForm = !this.showAddForm;
      if (!this.showAddForm) {
        this.resetForm();
      }
    },

    // Reset form
    resetForm() {
      this.formData = {
        nim: '',
        nama: '',
        ekspedisi: '',
        paket: '',
        tanggalKirim: '',
      };
      this.errors = {};
    },

    // Validasi form
    validateForm() {
      this.errors = {};
      let isValid = true;

      // Validasi NIM
      if (!this.formData.nim) {
        this.errors.nim = 'NIM wajib diisi';
        isValid = false;
      } else if (!/^[0-9]{9}$/.test(this.formData.nim)) {
        this.errors.nim = 'NIM harus 9 digit angka';
        isValid = false;
      }

      // Validasi nama
      if (!this.formData.nama || this.formData.nama.length < 3) {
        this.errors.nama = 'Nama minimal 3 karakter';
        isValid = false;
      }

      return isValid;
    },

    // Tambah delivery order
    tambahDeliveryOrder() {
      if (this.validateForm()) {
        const nomorDO = this.nomorDOBaru;
        const ekspedisiData = this.pengirimanList.find(e => e.kode === this.formData.ekspedisi);
        
        // Data DO baru
        const newDO = {
          nim: this.formData.nim,
          nama: this.formData.nama,
          status: 'Diproses',
          ekspedisi: ekspedisiData ? ekspedisiData.nama.split(' ')[0] : this.formData.ekspedisi,
          tanggalKirim: this.formData.tanggalKirim,
          paket: this.formData.paket,
          total: this.totalHargaPaket,
          perjalanan: [
            {
              waktu: new Date().toISOString().slice(0, 19).replace('T', ' '),
              keterangan: 'Pesanan diterima dan sedang diproses'
            }
          ]
        };

        // Tambahkan ke tracking menggunakan Vue.set untuk reaktivitas
        this.$set(this.tracking, nomorDO, newDO);
        
        Swal.fire({
          icon: 'success',
          title: 'Berhasil!',
          html: `Delivery Order <strong>${nomorDO}</strong> berhasil dibuat!`,
          confirmButtonColor: '#667eea',
          timer: 2500
        });
        
        this.resetForm();
        this.showAddForm = false;
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Oops...',
          text: 'Mohon periksa kembali input Anda!',
          confirmButtonColor: '#667eea'
        });
      }
    },

    // View detail DO
    viewDetail(nomorDO) {
      this.detailNomorDO = nomorDO;
      this.detailData = this.tracking[nomorDO];
      this.showDetailModal = true;
    },

    // Close detail modal
    closeDetailModal() {
      this.showDetailModal = false;
      this.detailNomorDO = '';
      this.detailData = null;
    }
  },

  mounted() {
    console.log('🚚 Aplikasi Tracking DO telah dimuat');
    console.log('Total DO:', Object.keys(this.tracking).length);
    
    // Set default tanggal kirim
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    this.formData.tanggalKirim = `${yyyy}-${mm}-${dd}`;
  }
});