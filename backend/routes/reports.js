const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const { getReportStats, downloadPlacementsCSV, downloadInternshipsCSV } = require('../controllers/reportController');

router.get('/stats', auth, roles('admin'), getReportStats);
router.get('/placements/csv', auth, roles('admin'), downloadPlacementsCSV);
router.get('/internships/csv', auth, roles('admin'), downloadInternshipsCSV);

module.exports = router;
