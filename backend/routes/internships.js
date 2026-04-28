const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const { getInternships, createInternship, updateInternship, deleteInternship } = require('../controllers/internshipController');

router.get('/', auth, getInternships);
router.post('/', auth, roles('admin'), createInternship);
router.put('/:id', auth, roles('admin'), updateInternship);
router.delete('/:id', auth, roles('admin'), deleteInternship);

module.exports = router;
