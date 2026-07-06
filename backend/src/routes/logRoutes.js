const express = require('express');
const router = express.Router();
const logController = require('../controllers/logController');
const authenticateToken = require('../middleware/auth');

router.post('/', authenticateToken, logController.createLog);
router.post('/bulk', authenticateToken, logController.createBulkLogs);
router.put('/:id', authenticateToken, logController.updateLog);
router.delete('/:id', authenticateToken, logController.deleteLog);

module.exports = router;
