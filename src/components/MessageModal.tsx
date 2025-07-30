import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot, 
  updateDoc, 
  arrayUnion, 
  serverTimestamp,
  query,
  orderBy 
} from 'firebase/firestore';
import { db } from '../lib/firebase';

interface Message {
  senderId: string;
  text: string;
  timestamp: any;
  read: boolean;
}

interface Conversation {
  participants: string[];
  messages: Message[];
  lastMessage?: Message;
  updatedAt: any;
}

interface MessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipient: {
    id: string;
    fullName: string;
    photo?: string;
  };
}

const MessageModal: React.FC<MessageModalProps> = ({ isOpen, onClose, recipient }) => {
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [conversationLoading, setConversationLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Generate conversation ID by sorting UIDs alphabetically
  const conversationId = user && recipient.id 
    ? [user.id, recipient.id].sort().join('_')
    : '';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (!isOpen || !conversationId) return;

    setConversationLoading(true);
    
    // Listen to conversation changes
    const conversationRef = doc(db, 'messages', conversationId);
    const unsubscribe = onSnapshot(conversationRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data() as Conversation;
        setMessages(data.messages || []);
        
        // Mark messages as read for current user
        markMessagesAsRead();
      } else {
        setMessages([]);
      }
      setConversationLoading(false);
    });

    return () => unsubscribe();
  }, [isOpen, conversationId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const markMessagesAsRead = async () => {
    if (!user || !conversationId) return;

    try {
    // Add better error handling for Firestore operations
      const conversationRef = doc(db, 'messages', conversationId);
      const conversationDoc = await getDoc(conversationRef);
      
      if (conversationDoc.exists()) {
        const data = conversationDoc.data() as Conversation;
        const updatedMessages = data.messages.map(msg => 
          msg.senderId !== user.id ? { ...msg, read: true } : msg
        );
        
        await updateDoc(conversationRef, {
          messages: updatedMessages,
          updatedAt: serverTimestamp()
        });
      }
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !user || !conversationId) return;

    setLoading(true);
    
    try {
      const newMessage: Message = {
        senderId: user.id,
        text: message.trim(),
        timestamp: new Date(),
        read: false
      };

      // Try to send message with error handling
      try {
        await addDoc(collection(db, 'messages'), messageData);
        console.log('Message sent successfully');
      } catch (firestoreError: any) {
        console.error('Firestore permission error:', firestoreError);
        
        if (firestoreError.code === 'permission-denied') {
          throw new Error('Unable to send message due to permission restrictions. Please check your Firebase configuration.');
        } else {
          throw firestoreError;
        }
      }
      const conversationDoc = await getDoc(conversationRef);

      if (conversationDoc.exists()) {
        // Update existing conversation
        await updateDoc(conversationRef, {
          messages: arrayUnion(newMessage),
          lastMessage: newMessage,
          updatedAt: serverTimestamp()
        });
      } else {
        // First create the document with empty messages array
        await setDoc(conversationRef, {
          participants: [user.id, recipient.id],
          messages: [],
          updatedAt: serverTimestamp()
        });
        
        // Then add the first message using arrayUnion
        await updateDoc(conversationRef, {
          messages: arrayUnion(newMessage),
          lastMessage: newMessage,
          updatedAt: serverTimestamp()
        });
      }

      setMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      alert(`Failed to send message: ${error.message || 'Please try again.'}`);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timestamp: any) => {
    if (!timestamp) return '';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    
    return date.toLocaleDateString();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-white rounded-lg shadow-xl w-full max-w-md h-96 flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-neutral-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-neutral-200">
                {recipient.photo ? (
                  <img 
                    src={recipient.photo} 
                    alt={recipient.fullName} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-primary-100">
                    <User size={20} className="text-primary-600" />
                  </div>
                )}
              </div>
              <div>
                <h3 className="font-semibold text-neutral-800">{recipient.fullName}</h3>
                <p className="text-sm text-neutral-500">VIT Alumni</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-neutral-100 rounded-full transition-colors"
            >
              <X size={20} className="text-neutral-500" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-neutral-50">
            {conversationLoading ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex items-center justify-center h-full text-neutral-500">
                <div className="text-center">
                  <MessageSquare size={48} className="mx-auto mb-3 text-neutral-300" />
                  <p className="font-medium">Start a conversation</p>
                  <p className="text-sm">Send a message to {recipient.fullName}</p>
                </div>
              </div>
            ) : (
              messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${msg.senderId === user?.id ? 'justify-end' : 'justify-start'} mb-2`}
                >
                  <div
                    className={`max-w-xs px-4 py-2 rounded-lg shadow-sm ${
                      msg.senderId === user?.id
                        ? 'bg-primary-600 text-white rounded-br-sm'
                        : 'bg-white text-neutral-800 border border-neutral-200 rounded-bl-sm'
                    }`}
                  >
                    <p className="text-sm leading-relaxed">{msg.text}</p>
                    <p className={`text-xs mt-1 ${
                      msg.senderId === user?.id ? 'text-primary-100' : 'text-neutral-400'
                    }`}>
                      {formatTime(msg.timestamp)}
                      {msg.senderId === user?.id && (
                        <span className="ml-1">
                          {msg.read ? '✓✓' : '✓'}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <form onSubmit={sendMessage} className="p-4 border-t border-neutral-200 bg-white">
            <div className="flex space-x-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={`Message ${recipient.fullName}...`}
                className="flex-1 px-4 py-2 border border-neutral-300 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !message.trim()}
                className="px-4 py-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center transition-colors"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <Send size={16} />
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default MessageModal;