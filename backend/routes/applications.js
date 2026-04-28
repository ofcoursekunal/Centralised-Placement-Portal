const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const { apply, getMyApplications, getJobApplications, updateApplicationStatus, getAllApplications } = require('../controllers/applicationController');

router.post('/apply/:jobId', auth, roles('student'), apply);
router.get('/my', auth, roles('student'), getMyApplications);
router.get('/job/:jobId', auth, roles('company', 'admin'), getJobApplications);
router.get('/all', auth, roles('admin'), getAllApplications);
router.put('/:id/status', auth, roles('company', 'admin'), updateApplicationStatus);

module.exports = router;
