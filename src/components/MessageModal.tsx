import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, User, MessageSquare } from 'lucide-react';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db, COLLECTIONS, type Message } from '../lib/firebase';

interface MessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipient: {
    id: string;
    fullName: string;
    photo?: string;
  };
}

const conversationIdFor = (a: string, b: string) => [a, b].sort().join('__');

const MessageModal: React.FC<MessageModalProps> = ({ isOpen, onClose, recipient }) => {
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [sending, setSending] = useState(false);
  const [conversationLoading, setConversationLoading] = useState(true);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Create or open the conversation when modal opens
  useEffect(() => {
    const setup = async () => {
      if (!isOpen || !user || !recipient.id) return;
      setConversationLoading(true);
      try {
        const convId = conversationIdFor(user.uid, recipient.id);
        const convRef = doc(db, COLLECTIONS.CONVERSATIONS, convId);
        const snap = await getDoc(convRef);
        if (!snap.exists()) {
          await setDoc(convRef, {
            participants: [user.uid, recipient.id].sort(),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            lastMessage: '',
          });
        }
        setConversationId(convId);
      } catch (err) {
        console.error('Error opening conversation:', err);
      } finally {
        setConversationLoading(false);
      }
    };
    setup();
  }, [isOpen, user, recipient.id]);

  // Subscribe to messages for this conversation
  useEffect(() => {
    if (!conversationId || !user) return;
    const q = query(
      collection(db, COLLECTIONS.MESSAGES),
      where('conversationId', '==', conversationId),
      orderBy('createdAt', 'asc')
    );
    const unsub = onSnapshot(q, async (snap) => {
      const data: Message[] = snap.docs.map((d) => ({
        ...(d.data() as Omit<Message, 'id'>),
        id: d.id,
      }));
      setMessages(data);
      // Mark unread messages (from the other side) as read
      const unread = data.filter((m) => !m.isRead && m.senderId !== user.uid);
      if (unread.length > 0) {
        try {
          const batch = writeBatch(db);
          unread.forEach((m) => {
            batch.update(doc(db, COLLECTIONS.MESSAGES, m.id), { isRead: true });
          });
          await batch.commit();
        } catch (err) {
          console.error('Failed to mark read:', err);
        }
      }
    });
    return () => unsub();
  }, [conversationId, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !user || !conversationId) return;
    const trimmed = message.trim();
    setSending(true);
    try {
      await addDoc(collection(db, COLLECTIONS.MESSAGES), {
        conversationId,
        senderId: user.uid,
        content: trimmed,
        isRead: false,
        createdAt: serverTimestamp(),
      });
      // Update conversation's lastMessage
      await updateDoc(doc(db, COLLECTIONS.CONVERSATIONS, conversationId), {
        lastMessage: trimmed,
        lastMessageAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setMessage('');
    } catch (err) {
      console.error('Error sending message:', err);
      alert('Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const formatTime = (ts: unknown) => {
    if (!ts) return '';
    const date = (ts as Timestamp).toDate ? (ts as Timestamp).toDate() : new Date(ts as string);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    if (diff < 60_000) return 'Just now';
    if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
    if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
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

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-neutral-50">
            {conversationLoading ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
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
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.senderId === user?.uid ? 'justify-end' : 'justify-start'
                  } mb-2`}
                >
                  <div
                    className={`max-w-xs px-4 py-2 rounded-lg shadow-sm ${
                      msg.senderId === user?.uid
                        ? 'bg-primary-600 text-white rounded-br-sm'
                        : 'bg-white text-neutral-800 border border-neutral-200 rounded-bl-sm'
                    }`}
                  >
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                    <p
                      className={`text-xs mt-1 ${
                        msg.senderId === user?.uid ? 'text-primary-100' : 'text-neutral-400'
                      }`}
                    >
                      {formatTime(msg.createdAt)}
                      {msg.senderId === user?.uid && (
                        <span className="ml-1">{msg.isRead ? '✓✓' : '✓'}</span>
                      )}
                    </p>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={sendMessage} className="p-4 border-t border-neutral-200 bg-white">
            <div className="flex space-x-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={`Message ${recipient.fullName}…`}
                className="flex-1 px-4 py-2 border border-neutral-300 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-500"
                disabled={sending || !user}
              />
              <button
                type="submit"
                disabled={sending || !message.trim() || !user}
                className="px-4 py-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {sending ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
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
