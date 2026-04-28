import React, { useState, useEffect, useRef } from 'react';
import { Search, Send, User, MessageSquare, Plus, Clock } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function Messages() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedConvo, setSelectedConvo] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [users, setUsers] = useState([]);
  const [showUserList, setShowUserList] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchConversations();
    const interval = setInterval(fetchConversations, 5000); // Poll for new conversations/messages
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedConvo) {
      fetchMessages(selectedConvo.user.id);
      const interval = setInterval(() => fetchMessages(selectedConvo.user.id), 3000); // Poll for new messages in active chat
      return () => clearInterval(interval);
    }
  }, [selectedConvo]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversations = async () => {
    try {
      const res = await api.get('/messages/conversations');
      setConversations(res.data.conversations);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch conversations', err);
    }
  };

  const fetchMessages = async (otherUserId) => {
    try {
      const res = await api.get(`/messages/${otherUserId}`);
      setMessages(res.data.messages);
    } catch (err) {
      console.error('Failed to fetch messages', err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConvo) return;

    setSending(true);
    try {
      await api.post('/messages', {
        receiverId: selectedConvo.user.id,
        content: newMessage.trim()
      });
      setNewMessage('');
      fetchMessages(selectedConvo.user.id);
      fetchConversations();
    } catch (err) {
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const startNewChat = async () => {
    try {
      const res = await api.get('/messages/users');
      setUsers(res.data.users);
      setShowUserList(true);
    } catch (err) {
      toast.error('Failed to load users');
    }
  };

  const selectUserForChat = (u) => {
    setSelectedConvo({ user: u });
    setMessages([]);
    setShowUserList(false);
  };

  return (
    <div className="flex h-[calc(100vh-160px)] bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden animate-slide-up">
      {/* Sidebar: Conversations */}
      <div className="w-80 border-r border-gray-800 flex flex-col">
        <div className="p-4 border-b border-gray-800 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Messages</h2>
          <button onClick={startNewChat} className="p-2 bg-primary-600 rounded-xl text-white hover:bg-primary-500 transition-colors">
            <Plus className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 border-b border-gray-800">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input className="input pl-9" placeholder="Search chats..." />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>No conversations yet</p>
            </div>
          ) : (
            conversations.map((convo) => (
              <button
                key={convo.user.id}
                onClick={() => setSelectedConvo(convo)}
                className={`w-full p-4 flex items-center gap-3 border-b border-gray-800/50 hover:bg-gray-800/50 transition-colors ${selectedConvo?.user.id === convo.user.id ? 'bg-gray-800 border-l-4 border-l-primary-600' : ''}`}
              >
                <div className={`w-12 h-12 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-white ${convo.user.role === 'company' ? 'bg-emerald-900 text-emerald-300' : 'bg-blue-900 text-blue-300'}`}>
                  {convo.user.name.charAt(0)}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-semibold text-white truncate">{convo.user.name}</h3>
                    {convo.unreadCount > 0 && (
                      <span className="bg-primary-600 text-white text-[10px] px-1.5 py-0.5 rounded-full">{convo.unreadCount}</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 truncate">{convo.lastMessage?.content}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Main: Chat View */}
      <div className="flex-1 flex flex-col bg-gray-950/50">
        {selectedConvo ? (
          <>
            {/* Chat Header */}
            <div className="p-4 bg-gray-900 border-b border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${selectedConvo.user.role === 'company' ? 'bg-emerald-900 text-emerald-300' : 'bg-blue-900 text-blue-300'}`}>
                  {selectedConvo.user.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-semibold text-white leading-none">{selectedConvo.user.name}</h3>
                  <span className="text-[10px] text-gray-500 capitalize">{selectedConvo.user.role}</span>
                </div>
              </div>
            </div>

            {/* Message History */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((msg) => {
                const isMe = msg.senderId === user.id;
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-scale-in`}>
                    <div className={`max-w-[70%] p-3 rounded-2xl text-sm ${isMe ? 'bg-primary-600 text-white rounded-tr-none shadow-lg shadow-primary-900/20' : 'bg-gray-800 text-gray-200 rounded-tl-none border border-gray-700'}`}>
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                      <div className={`flex items-center gap-1 mt-1 text-[10px] ${isMe ? 'text-white/60' : 'text-gray-500'}`}>
                        <Clock className="w-2.5 h-2.5" />
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-4 bg-gray-900 border-t border-gray-800">
              <form onSubmit={handleSendMessage} className="flex gap-3">
                <input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="flex-1 input bg-gray-950 border-gray-800 text-sm py-3"
                  placeholder="Type a message..."
                  disabled={sending}
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim() || sending}
                  className="btn-primary w-12 h-12 justify-center rounded-xl p-0 transition-all hover:scale-105"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="w-20 h-20 bg-gray-900 rounded-full flex items-center justify-center mb-4">
              <MessageSquare className="w-10 h-10 text-gray-700" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Select a conversation</h2>
            <p className="text-gray-500 max-w-sm">Connect with recruiters or students directly. Select someone from the list to start chatting.</p>
          </div>
        )}
      </div>

      {/* User Modal for New Chat */}
      {showUserList && (
        <div className="modal-overlay" onClick={() => setShowUserList(false)}>
          <div className="modal max-w-md w-full" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="text-lg font-bold text-white">Start New Chat</h2>
              <button onClick={() => setShowUserList(false)} className="btn-ghost p-1 text-gray-500 hover:text-white">✕</button>
            </div>
            <div className="modal-body overflow-y-auto max-h-[400px] p-0">
              {users.map((u) => (
                <button
                  key={u.id}
                  onClick={() => selectUserForChat(u)}
                  className="w-full p-4 flex items-center gap-4 hover:bg-gray-800/50 transition-colors border-b border-gray-800"
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white flex-shrink-0 ${u.role === 'company' ? 'bg-emerald-900' : 'bg-blue-900'}`}>
                    {u.name.charAt(0)}
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-white">{u.name}</p>
                    <p className="text-xs text-gray-500 capitalize">{u.role} • {u.email}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
