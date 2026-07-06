const prisma = require('../config/prisma');

// Data interval standar komponen kendaraan (dalam km)
const KOMPONEN_INTERVALS = {
  'Oli Mesin': 10000,
  'Filter Oli': 10000,
  'Kampas Rem': 30000,
  'Busi': 30000,
  'Filter Udara': 25000,
  'Filter AC / Kabin': 15000,
  'Minyak Rem': 30000,
  'Air Radiator (Coolant)': 40000,
  'Sokbreker (Shock Absorber)': 70000,
  'Tierod End & Ball Joint': 90000,
  'Bushing Arm (Karet Suspensi)': 70000,
  'Bearing Roda': 100000,
};

exports.getLogsByVehicle = async (req, res) => {
  const { id } = req.params;
  const logs = await prisma.maintenanceLog.findMany({
    where: { vehicleId: parseInt(id) },
    orderBy: { tanggal: 'desc' },
  });
  res.json(logs);
};

exports.createLog = async (req, res) => {
  const { komponen, km, vehicleId } = req.body;
  const log = await prisma.maintenanceLog.create({
    data: { komponen, km, vehicleId: parseInt(vehicleId) },
  });
  res.status(201).json(log);
};

// Bulk create - menerima array komponen sekaligus
exports.createBulkLogs = async (req, res) => {
  const { komponenList, km, vehicleId } = req.body;

  if (!Array.isArray(komponenList) || komponenList.length === 0) {
    return res.status(400).json({ error: 'komponenList harus berupa array dan tidak boleh kosong' });
  }

  try {
    const now = new Date();
    const logs = [];
    for (const komponen of komponenList) {
      const log = await prisma.maintenanceLog.create({
        data: {
          komponen,
          km: parseInt(km),
          vehicleId: parseInt(vehicleId),
          tanggal: now,
        },
      });
      logs.push(log);
    }
    res.status(201).json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Gagal menyimpan log perawatan' });
  }
};

exports.updateLog = async (req, res) => {
  const { id } = req.params;
  const { komponen, km } = req.body;
  const log = await prisma.maintenanceLog.update({
    where: { id: parseInt(id) },
    data: { komponen, km },
  });
  res.json(log);
};

exports.deleteLog = async (req, res) => {
  const { id } = req.params;
  await prisma.maintenanceLog.delete({ where: { id: parseInt(id) } });
  res.sendStatus(204);
};

// Prediksi per-komponen berdasarkan interval standar
exports.getPrediction = async (req, res) => {
  const { id } = req.params;
  
  // Ambil semua log untuk kendaraan ini
  const allLogs = await prisma.maintenanceLog.findMany({
    where: { vehicleId: parseInt(id) },
    orderBy: { km: 'desc' },
  });

  if (allLogs.length === 0) {
    return res.json({ 
      status: 'Belum Ada Data', 
      next_service: 'Belum ada data',
      components: [] 
    });
  }

  // Cari log terakhir per komponen
  const latestPerKomponen = {};
  for (const log of allLogs) {
    if (!latestPerKomponen[log.komponen]) {
      latestPerKomponen[log.komponen] = log;
    }
  }

  // Hitung prediksi per komponen
  const components = Object.entries(latestPerKomponen).map(([komponen, log]) => {
    const interval = KOMPONEN_INTERVALS[komponen] || 10000;
    const nextServiceKm = log.km + interval;
    return {
      komponen,
      lastKm: log.km,
      lastDate: log.tanggal,
      interval,
      nextServiceKm,
    };
  });

  // Status keseluruhan: ambil KM tertinggi dari semua log
  const maxKm = allLogs[0].km;
  const needsService = components.some(c => maxKm >= c.nextServiceKm);
  const status = needsService ? 'Servis Segera' : 'Layak';
  
  // Next service = komponen paling dekat jadwal servisnya
  const nextServiceKm = Math.min(...components.map(c => c.nextServiceKm));

  res.json({ status, next_service: nextServiceKm, components });
};
