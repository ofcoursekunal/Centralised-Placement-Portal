const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const { getPlacements, createPlacement, updatePlacement, deletePlacement } = require('../controllers/placementController');

router.get('/', auth, getPlacements);
router.post('/', auth, roles('admin'), createPlacement);
router.put('/:id', auth, roles('admin'), updatePlacement);
router.delete('/:id', auth, roles('admin'), deletePlacement);

module.exports = router;
