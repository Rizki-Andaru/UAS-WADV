# AutoCare+

Aplikasi web untuk pengelolaan dan pemantauan perawatan kendaraan.

## 🚀 Prasyarat

Sebelum memulai, pastikan Anda telah menginstal:
- [Node.js](https://nodejs.org/) (disarankan versi LTS)
- [MySQL](https://www.mysql.com/) (XAMPP atau instalasi terpisah)
- [Git](https://git-scm.com/)

## 🛠️ Instalasi & Konfigurasi

### 1. Clone Repositori
```bash
git clone <URL_REPO_GITHUB_ANDA>
cd <NAMA_FOLDER_PROYEK>
```

### 2. Konfigurasi Backend
1. Masuk ke direktori backend:
   ```bash
   cd backend
   ```
2. Pastikan database MySQL sudah berjalan dan buat database baru dengan nama `autocare`.
3. Buat atau sesuaikan file `.env` di dalam folder `backend/` berdasarkan konfigurasi database Anda:
   ```env
   DATABASE_URL="mysql://root:@127.0.0.1:3306/autocare"
   JWT_SECRET="secret"
   ```
4. Instal dependencies dan jalankan migrasi database:
   ```bash
   npm install
   npx prisma migrate dev --name init
   ```

### 3. Konfigurasi Frontend
1. Buka terminal baru dan masuk ke direktori frontend:
   ```bash
   cd frontend
   ```
2. Instal dependencies:
   ```bash
   npm install
   ```

## 💻 Cara Menjalankan Aplikasi

Anda perlu menjalankan dua terminal secara bersamaan:

1. **Terminal Backend:**
   ```bash
   cd backend
   node src/index.js
   ```

2. **Terminal Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

Aplikasi akan berjalan di browser pada alamat yang tertera di terminal frontend (biasanya `http://localhost:5173`).

## 🔐 Keamanan & Autentikasi API

Aplikasi ini menggunakan JSON Web Token (JWT) untuk mengamankan komunikasi data antara klien dan server.

- **Mengapa Token Diperlukan?** Hampir seluruh REST API (kecuali registrasi dan login) memerlukan token JWT yang valid dalam header `Authorization: Bearer <token_anda>` untuk memastikan bahwa hanya pengguna terautentikasi yang dapat mengakses, menambah, atau memodifikasi data kendaraan dan log mereka sendiri.
- **Daftar Endpoint:** Saat backend dijalankan, daftar lengkap REST API yang tersedia akan otomatis tercetak di terminal backend sebagai referensi pengembangan.

## 🔑 Fitur Utama
- Autentikasi Pengguna (Register & Login)
- Dasbor Kendaraan
- Tambah, Pantau, dan Kelola Data Kendaraan
- Log Perawatan Kendaraan
