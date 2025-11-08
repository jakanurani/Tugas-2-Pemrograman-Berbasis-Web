var app = new Vue({
  el: '#app',
  data: {
    // Data dari dataBahanAjar.js
    upbjjList: ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"],
    kategoriList: ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"],
    stok: [
      {
        kode: "EKMA4116",
        judul: "Pengantar Manajemen",
        kategori: "MK Wajib",
        upbjj: "Jakarta",
        lokasiRak: "R1-A3",
        harga: 65000,
        qty: 28,
        safety: 20,
        catatanHTML: "<em>Edisi 2024, cetak ulang</em>"
      },
      {
        kode: "EKMA4115",
        judul: "Pengantar Akuntansi",
        kategori: "MK Wajib",
        upbjj: "Jakarta",
        lokasiRak: "R1-A4",
        harga: 60000,
        qty: 7,
        safety: 15,
        catatanHTML: "<strong>Cover baru</strong>"
      },
      {
        kode: "BIOL4201",
        judul: "Biologi Umum (Praktikum)",
        kategori: "Praktikum",
        upbjj: "Surabaya",
        lokasiRak: "R3-B2",
        harga: 80000,
        qty: 12,
        safety: 10,
        catatanHTML: "Butuh <u>pendingin</u> untuk kit basah"
      },
      {
        kode: "FISIP4001",
        judul: "Dasar-Dasar Sosiologi",
        kategori: "MK Pilihan",
        upbjj: "Makassar",
        lokasiRak: "R2-C1",
        harga: 55000,
        qty: 2,
        safety: 8,
        catatanHTML: "Stok <i>menipis</i>, prioritaskan reorder"
      }
    ],

    // Filter states
    filterUpbjj: '',
    filterKategori: '',
    filterStokKritis: false,
    sortBy: '',

    // Form states
    showAddForm: false,
    formData: {
      kode: '',
      judul: '',
      kategori: '',
      upbjj: '',
      lokasiRak: '',
      harga: 0,
      qty: 0,
      safety: 0,
      catatanHTML: ''
    },
    errors: {},

    // Edit states
    showEditModal: false,
    editData: {},
    editIndex: -1
  },

  computed: {
    // Computed property untuk filter dan sort data
    // Tidak perlu recompute setiap kali (efisien)
    filteredStok() {
      let result = this.stok;

      // Filter berdasarkan UT Daerah
      if (this.filterUpbjj !== '') {
        result = result.filter(item => item.upbjj === this.filterUpbjj);
      }

      // Filter berdasarkan Kategori (dependent on UT Daerah)
      if (this.filterKategori !== '') {
        result = result.filter(item => item.kategori === this.filterKategori);
      }

      // Filter stok kritis (menipis atau kosong)
      if (this.filterStokKritis) {
        result = result.filter(item => item.qty < item.safety || item.qty === 0);
      }

      // Sort
      if (this.sortBy === 'judul') {
        result = result.slice().sort((a, b) => a.judul.localeCompare(b.judul));
      } else if (this.sortBy === 'qty') {
        result = result.slice().sort((a, b) => a.qty - b.qty);
      } else if (this.sortBy === 'harga') {
        result = result.slice().sort((a, b) => a.harga - b.harga);
      }

      return result;
    },

    // Computed untuk menghitung total stok
    totalStok() {
      return this.stok.reduce((sum, item) => sum + item.qty, 0);
    },

    // Computed untuk menghitung jumlah stok kritis
    totalStokKritis() {
      return this.stok.filter(item => item.qty < item.safety || item.qty === 0).length;
    }
  },

  watch: {
    // Watcher 1: Monitor perubahan filter UT Daerah
    // Ketika UT Daerah berubah, reset filter kategori
    filterUpbjj(newVal, oldVal) {
      if (newVal !== oldVal) {
        this.filterKategori = '';
        console.log('Filter UT Daerah berubah:', newVal);
      }
    },

    // Watcher 2: Monitor perubahan stok untuk alert stok menipis
    stok: {
      handler(newStok) {
        const kritisItems = newStok.filter(item => item.qty < item.safety && item.qty > 0);
        const kosongItems = newStok.filter(item => item.qty === 0);
        
        if (kritisItems.length > 0 || kosongItems.length > 0) {
          console.log('⚠️ Peringatan Stok:');
          if (kosongItems.length > 0) {
            console.log(`- ${kosongItems.length} item stok KOSONG`);
          }
          if (kritisItems.length > 0) {
            console.log(`- ${kritisItems.length} item stok MENIPIS`);
          }
        }
      },
      deep: true
    },

    // Watcher 3: Monitor form kode untuk validasi format
    'formData.kode'(newVal) {
      if (newVal && !/^[A-Z]{4}[0-9]{4}$/.test(newVal)) {
        this.errors.kode = 'Format kode harus 4 huruf besar + 4 angka (contoh: EKMA4116)';
      } else {
        this.errors.kode = '';
      }
    }
  },

  methods: {
    // Format rupiah
    formatRupiah(angka) {
      return 'Rp ' + angka.toLocaleString('id-ID');
    },

    // Reset filter
    resetFilter() {
      this.filterUpbjj = '';
      this.filterKategori = '';
      this.filterStokKritis = false;
      this.sortBy = '';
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
        kode: '',
        judul: '',
        kategori: '',
        upbjj: '',
        lokasiRak: '',
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: ''
      };
      this.errors = {};
    },

    // Validasi form
    validateForm() {
      this.errors = {};
      let isValid = true;

      // Validasi kode
      if (!this.formData.kode) {
        this.errors.kode = 'Kode mata kuliah wajib diisi';
        isValid = false;
      } else if (!/^[A-Z]{4}[0-9]{4}$/.test(this.formData.kode)) {
        this.errors.kode = 'Format kode harus 4 huruf besar + 4 angka (contoh: EKMA4116)';
        isValid = false;
      } else if (this.stok.find(item => item.kode === this.formData.kode)) {
        this.errors.kode = 'Kode mata kuliah sudah ada dalam database';
        isValid = false;
      }

      // Validasi judul
      if (!this.formData.judul || this.formData.judul.length < 5) {
        this.errors.judul = 'Judul minimal 5 karakter';
        isValid = false;
      }

      // Validasi harga
      if (this.formData.harga <= 0) {
        this.errors.harga = 'Harga harus lebih dari 0';
        isValid = false;
      }

      return isValid;
    },

    // Tambah bahan ajar
    tambahBahanAjar() {
      if (this.validateForm()) {
        const newItem = {
          kode: this.formData.kode,
          judul: this.formData.judul,
          kategori: this.formData.kategori,
          upbjj: this.formData.upbjj,
          lokasiRak: this.formData.lokasiRak,
          harga: parseInt(this.formData.harga),
          qty: parseInt(this.formData.qty),
          safety: parseInt(this.formData.safety),
          catatanHTML: this.formData.catatanHTML
        };

        this.stok.push(newItem);
        
        Swal.fire({
          icon: 'success',
          title: 'Berhasil!',
          text: 'Bahan ajar berhasil ditambahkan!',
          confirmButtonColor: '#667eea',
          timer: 2000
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

    // Edit stok
    editStok(item) {
      this.editIndex = this.stok.indexOf(item);
      this.editData = { ...item };
      this.showEditModal = true;
    },

    // Update stok
    updateStok() {
      if (this.editIndex !== -1) {
        // Update menggunakan Vue.set untuk reaktivitas
        this.$set(this.stok, this.editIndex, { ...this.editData });
        
        Swal.fire({
          icon: 'success',
          title: 'Berhasil!',
          text: 'Data stok berhasil diupdate!',
          confirmButtonColor: '#667eea',
          timer: 2000
        });
        
        this.closeEditModal();
      }
    },

    // Close edit modal
    closeEditModal() {
      this.showEditModal = false;
      this.editData = {};
      this.editIndex = -1;
    }
  },

  mounted() {
    console.log('📦 Aplikasi Stok Bahan Ajar telah dimuat');
    console.log('Total bahan ajar:', this.stok.length);
    
    // Cek stok kritis saat pertama kali load
    const kritisCount = this.stok.filter(item => item.qty < item.safety).length;
    const kosongCount = this.stok.filter(item => item.qty === 0).length;
    
    if (kritisCount > 0 || kosongCount > 0) {
      console.log('⚠️ Peringatan: Ada', kritisCount + kosongCount, 'item dengan stok kritis/kosong');
    }
  }
});