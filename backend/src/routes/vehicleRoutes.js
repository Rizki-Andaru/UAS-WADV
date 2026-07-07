const express = require('express');
const router = express.Router();
const vehicleController = require('../controllers/vehicleController');
const logController = require('../controllers/logController');
const authenticateToken = require('../middleware/auth');

router.get('/', authenticateToken, vehicleController.getAllVehicles);
router.get('/:id', authenticateToken, vehicleController.getVehicleById);
router.post('/', authenticateToken, vehicleController.createVehicle);
router.get('/:id/logs', authenticateToken, logController.getLogsByVehicle);
router.get('/:id/prediction', authenticateToken, logController.getPrediction);

module.exports = router;
