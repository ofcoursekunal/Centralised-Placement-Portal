const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const { handleChat } = require('../controllers/chatController');

router.use(auth, roles('student'));
router.post('/', handleChat);

module.exports = router;
