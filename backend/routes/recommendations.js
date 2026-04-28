const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const { getRecommendations, getSkillGap } = require('../controllers/recommendationController');

router.get('/', auth, roles('student'), getRecommendations);
router.get('/skill-gap', auth, roles('student'), getSkillGap);

module.exports = router;
