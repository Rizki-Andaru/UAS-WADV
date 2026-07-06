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

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
