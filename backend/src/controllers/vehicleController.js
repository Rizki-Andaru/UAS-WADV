const prisma = require('../config/prisma');

exports.getAllVehicles = async (req, res) => {
  const vehicles = await prisma.vehicle.findMany({ where: { userId: req.user.userId } });
  res.json(vehicles);
};

exports.getVehicleById = async (req, res) => {
  const { id } = req.params;
  try {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: parseInt(id), userId: req.user.userId },
    });

    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    res.json(vehicle);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.createVehicle = async (req, res) => {
  const { merk, model, plat } = req.body;
  const vehicle = await prisma.vehicle.create({
    data: { merk, model, plat, userId: req.user.userId },
  });
  res.status(201).json(vehicle);
};
