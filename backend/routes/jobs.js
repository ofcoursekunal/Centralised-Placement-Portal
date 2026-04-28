const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const { getJobs, getJobById, createJob, updateJob, deleteJob, getCompanyJobs } = require('../controllers/jobController');

router.get('/', auth, getJobs);
router.get('/my-jobs', auth, roles('company'), getCompanyJobs);
router.get('/:id', auth, getJobById);
router.post('/', auth, roles('company', 'admin'), createJob);
router.put('/:id', auth, roles('company', 'admin'), updateJob);
router.delete('/:id', auth, roles('company', 'admin'), deleteJob);

module.exports = router;
