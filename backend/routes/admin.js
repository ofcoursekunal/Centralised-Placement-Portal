const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const { getStats, getStudents, getStudentById, updateStudent, deleteStudent, addStudent, getCompanies, verifyCompany, updateCompany, autoVerifyCompany, getPlacementStats } = require('../controllers/adminController');

router.use(auth, roles('admin'));
router.get('/stats', getStats);
router.get('/students', getStudents);
router.get('/students/:id', getStudentById);
router.post('/students', addStudent);
router.put('/students/:id', updateStudent);
router.delete('/students/:id', deleteStudent);
router.get('/companies', getCompanies);
router.put('/companies/:id/verify', verifyCompany);
router.put('/companies/:id/auto-verify', autoVerifyCompany);
router.put('/companies/:id', updateCompany);
router.get('/placement-stats', getPlacementStats);

module.exports = router;
