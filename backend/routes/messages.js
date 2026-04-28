const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getConversations, getMessages, sendMessage, startConversation } = require('../controllers/messageController');

router.use(auth); // Any authenticated user can use messaging

router.get('/conversations', getConversations);
router.get('/users', startConversation);
router.get('/:otherUserId', getMessages);
router.post('/', sendMessage);

module.exports = router;
