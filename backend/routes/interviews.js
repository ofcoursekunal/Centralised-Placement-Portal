const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const { getInterviews, scheduleInterview, updateInterview, deleteInterview } = require('../controllers/interviewController');

router.get('/', auth, getInterviews);
router.post('/', auth, roles('admin', 'company'), scheduleInterview);
router.put('/:id', auth, roles('admin', 'company'), updateInterview);
router.delete('/:id', auth, roles('admin', 'company'), deleteInterview);

module.exports = router;
