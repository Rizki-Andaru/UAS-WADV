const prisma = require('../config/prisma');

exports.getAllVehicles = async (req, res) => {
  const vehicles = await prisma.vehicle.findMany({ where: { userId: req.user.userId } });
  res.json(vehicles);
};

exports.createVehicle = async (req, res) => {
  const { merk, model, plat } = req.body;
  const vehicle = await prisma.vehicle.create({
    data: { merk, model, plat, userId: req.user.userId },
  });
  res.status(201).json(vehicle);
};
