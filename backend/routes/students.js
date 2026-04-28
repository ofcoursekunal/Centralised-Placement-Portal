const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const { getStudents } = require('../controllers/adminController');

// Shared access for Admin and Company
router.get('/', auth, roles('admin', 'company'), getStudents);

module.exports = router;
