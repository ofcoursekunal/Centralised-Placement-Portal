const { Op } = require('sequelize');
const { Message, User } = require('../models');

exports.getConversations = async (req, res) => {
  try {
    const userId = req.user.id;
    // Find all distinct users that this user has sent messages to or received messages from
    const messages = await Message.findAll({
      where: {
        [Op.or]: [{ senderId: userId }, { receiverId: userId }]
      },
      order: [['createdAt', 'DESC']],
      include: [
        { model: User, as: 'sender', attributes: ['id', 'name', 'role'] },
        { model: User, as: 'receiver', attributes: ['id', 'name', 'role'] }
      ]
    });

    // Extract unique conversations
    const conversationMap = new Map();
    messages.forEach(msg => {
      const otherUser = msg.senderId === userId ? msg.receiver : msg.sender;
      if (otherUser && !conversationMap.has(otherUser.id)) {
        conversationMap.set(otherUser.id, {
          user: otherUser,
          lastMessage: msg,
          unreadCount: 0 // Will calculate unread next
        });
      }
    });

    // Calculate unreads
    const unreadMessages = await Message.findAll({
      where: { receiverId: userId, isRead: false }
    });
    
    unreadMessages.forEach(msg => {
      if (conversationMap.has(msg.senderId)) {
        conversationMap.get(msg.senderId).unreadCount += 1;
      }
    });

    const conversations = Array.from(conversationMap.values());
    res.json({ success: true, conversations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const userId = req.user.id;
    const { otherUserId } = req.params;

    const messages = await Message.findAll({
      where: {
        [Op.or]: [
          { senderId: userId, receiverId: otherUserId },
          { senderId: otherUserId, receiverId: userId }
        ]
      },
      order: [['createdAt', 'ASC']]
    });

    // Mark as read
    await Message.update({ isRead: true }, {
      where: { receiverId: userId, senderId: otherUserId, isRead: false }
    });

    res.json({ success: true, messages });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const senderId = req.user.id;
    const { receiverId, content } = req.body;

    if (!receiverId || !content) {
      return res.status(400).json({ success: false, message: 'Receiver ID and content are required' });
    }

    const message = await Message.create({ senderId, receiverId, content });
    res.json({ success: true, message });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Start a conversation via email lookups usually
exports.startConversation = async (req, res) => {
    try {
        // Just return all users to the student/company so they can find who to talk to,
        // In a real app we would strictly filter this. For now, let's grab all Companies and Students.
        const users = await User.findAll({ 
            where: { role: { [Op.in]: ['student', 'company'] }, id: { [Op.ne]: req.user.id } },
            attributes: ['id', 'name', 'role', 'email'] 
        });
        res.json({ success: true, users });
    } catch(err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
