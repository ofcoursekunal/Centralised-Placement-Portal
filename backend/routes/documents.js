const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const upload = require('../middleware/upload');
const { getDocuments, uploadDocument, reviewDocument, deleteDocument } = require('../controllers/documentController');

router.get('/', auth, getDocuments);
router.post('/upload', auth, roles('student'), upload.single('file'), uploadDocument);
router.put('/:id/review', auth, roles('admin'), reviewDocument);
router.delete('/:id', auth, deleteDocument);

module.exports = router;
