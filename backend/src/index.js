require('dotenv').config(); // WAJIB DI BARIS PERTAMA

const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3000;
const authRoutes = require('./routes/authRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const logRoutes = require('./routes/logRoutes');

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/maintenance-logs', logRoutes);

app.get('/', (req, res) => {
  res.send('AutoCare+ API is running');
});

const apiDocs = `
--- Daftar Endpoint REST API ---
| Method | Endpoint | Business Goal | Expected Output |
| :--- | :--- | :--- | :--- |
| POST | /api/auth/register | Registrasi akun | {user} |
| POST | /api/auth/login | Login & JWT | {user, token} |
| GET | /api/vehicles | Lihat daftar kendaraan | [{vehicle}] |
| GET | /api/vehicles/:id/logs | Lihat riwayat servis | [{log}] |
| POST | /api/maintenance-logs | Tambah log servis | {log} |
| PUT | /api/maintenance-logs/:id | Update data servis | {log} |
| DELETE | /api/maintenance-logs/:id | Hapus data servis | 204 No Content |
| GET | /api/vehicles/:id/prediction | Cek jadwal servis | {status, next_service} |
---------------------------------
`;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(apiDocs);
});
