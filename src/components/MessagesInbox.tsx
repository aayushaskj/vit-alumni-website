import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, User, Circle, Search } from 'lucide-react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  where,
  limit,
  type Timestamp,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db, COLLECTIONS, type AlumniProfile, type Message } from '../lib/firebase';
import MessageModal from './MessageModal';

interface ConversationWithDetails {
  id: string;
  participants: string[];
  updatedAt?: unknown;
  createdAt?: unknown;
  otherUser: {
    id: string;
    fullName: string;
    photo?: string;
  };
  lastMessage?: Message;
  unreadCount: number;
}

const MessagesInbox: React.FC = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<ConversationWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterUnread, setFilterUnread] = useState(false);
  const [selectedRecipient, setSelectedRecipient] = useState<{
    id: string;
    fullName: string;
    photo?: string;
  } | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    // Listen for conversations where the user is a participant
    const q = query(
      collection(db, COLLECTIONS.CONVERSATIONS),
      where('participants', 'array-contains', user.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsub = onSnapshot(
      q,
      async (snap) => {
        try {
          const convs = await Promise.all(
            snap.docs.map(async (d) => {
              const data = d.data() as {
                participants: string[];
                updatedAt?: unknown;
                createdAt?: unknown;
                lastMessage?: string;
              };
              const otherUserId = data.participants.find((id) => id !== user.uid) || '';

              // Fetch other user profile
              let otherUser = { id: otherUserId, fullName: 'Unknown User', photo: '' };
              if (otherUserId) {
                try {
                  const profileSnap = await getDoc(doc(db, COLLECTIONS.ALUMNI, otherUserId));
                  if (profileSnap.exists()) {
                    const p = profileSnap.data() as AlumniProfile;
                    otherUser = {
                      id: otherUserId,
                      fullName: p.fullName || 'Unknown User',
                      photo: p.photoURL || '',
                    };
                  }
                } catch (err) {
                  console.error('Failed to load other user:', err);
                }
              }

              // Load last message
              let lastMessage: Message | undefined;
              try {
                const lastQ = query(
                  collection(db, COLLECTIONS.MESSAGES),
                  where('conversationId', '==', d.id),
                  orderBy('createdAt', 'desc'),
                  limit(1)
                );
                const lastSnap = await getDocs(lastQ);
                if (!lastSnap.empty) {
                  const m = lastSnap.docs[0];
                  lastMessage = { ...(m.data() as Omit<Message, 'id'>), id: m.id };
                }
              } catch (err) {
                console.error('Failed to load last message:', err);
              }

              // Count unread (messages where isRead=false and senderId != me)
              let unreadCount = 0;
              try {
                const unreadQ = query(
                  collection(db, COLLECTIONS.MESSAGES),
                  where('conversationId', '==', d.id),
                  where('isRead', '==', false)
                );
                const unreadSnap = await getDocs(unreadQ);
                unreadSnap.forEach((m) => {
                  const data = m.data() as Message;
                  if (data.senderId !== user.uid) unreadCount++;
                });
              } catch (err) {
                console.error('Failed to count unread:', err);
              }

              return {
                id: d.id,
                participants: data.participants,
                updatedAt: data.updatedAt,
                createdAt: data.createdAt,
                otherUser,
                lastMessage,
                unreadCount,
              } as ConversationWithDetails;
            })
          );
          setConversations(convs);
        } catch (err) {
          console.error('Error loading conversations:', err);
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        console.error('Conversation listener error:', err);
        setLoading(false);
      }
    );

    return () => unsub();
  }, [user]);

  const filteredConversations = conversations.filter((c) => {
    const matchesSearch =
      searchTerm === '' || c.otherUser.fullName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesUnread = !filterUnread || c.unreadCount > 0;
    return matchesSearch && matchesUnread;
  });

  const formatTime = (ts: unknown) => {
    if (!ts) return '';
    const date = (ts as Timestamp).toDate ? (ts as Timestamp).toDate() : new Date(ts as string);
    const diff = Date.now() - date.getTime();
    if (diff < 60_000) return 'Just now';
    if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
    if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
    return date.toLocaleDateString();
  };

  const getTotalUnreadCount = () =>
    conversations.reduce((total, c) => total + c.unreadCount, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm border border-neutral-200">
        <div className="p-6 border-b border-neutral-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-2">
              <MessageSquare size={24} className="text-primary-600" />
              <h2 className="text-xl font-semibold">Message Center</h2>
              {getTotalUnreadCount() > 0 && (
                <span className="bg-red-500 text-white px-2 py-1 rounded-full text-sm font-medium">
                  {getTotalUnreadCount()}
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                  size={16}
                />
                <input
                  type="text"
                  placeholder="Search conversations…"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-4 py-2 border border-neutral-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 w-48"
                />
              </div>
              <button
                onClick={() => setFilterUnread(!filterUnread)}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  filterUnread
                    ? 'bg-primary-600 text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                Unread Only
              </button>
            </div>
          </div>
        </div>

        <div className="divide-y divide-neutral-200">
          {filteredConversations.length === 0 ? (
            <div className="p-8 text-center">
              <MessageSquare size={48} className="mx-auto mb-4 text-neutral-300" />
              <h3 className="text-lg font-semibold mb-2">
                {searchTerm || filterUnread ? 'No matching conversations' : 'No messages yet'}
              </h3>
              <p className="text-neutral-600">
                {searchTerm || filterUnread
                  ? 'Try adjusting your search or filters'
                  : 'Start connecting with fellow alumni to begin conversations'}
              </p>
              {(searchTerm || filterUnread) && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setFilterUnread(false);
                  }}
                  className="mt-4 text-primary-600 hover:text-primary-700 font-medium"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            filteredConversations.map((c) => (
              <motion.div
                key={c.id}
                className={`p-4 hover:bg-neutral-50 cursor-pointer transition-colors ${
                  c.unreadCount > 0 ? 'bg-blue-50/30' : ''
                }`}
                whileHover={{ x: 4 }}
                onClick={() => setSelectedRecipient(c.otherUser)}
              >
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-neutral-200 border-2 border-white shadow-sm">
                      {c.otherUser.photo ? (
                        <img
                          src={c.otherUser.photo}
                          alt={c.otherUser.fullName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-primary-100">
                          <User size={20} className="text-primary-600" />
                        </div>
                      )}
                    </div>
                    {c.unreadCount > 0 && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center border-2 border-white">
                        <span className="text-white text-xs font-semibold">
                          {c.unreadCount > 9 ? '9+' : c.unreadCount}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3
                        className={`font-medium truncate ${
                          c.unreadCount > 0
                            ? 'text-neutral-900 font-semibold'
                            : 'text-neutral-700'
                        }`}
                      >
                        {c.otherUser.fullName}
                      </h3>
                      <span
                        className={`text-xs flex-shrink-0 ${
                          c.unreadCount > 0 ? 'text-neutral-600 font-medium' : 'text-neutral-500'
                        }`}
                      >
                        {c.lastMessage ? formatTime(c.lastMessage.createdAt) : formatTime(c.createdAt)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <p
                        className={`text-sm truncate ${
                          c.unreadCount > 0
                            ? 'text-neutral-900 font-semibold'
                            : 'text-neutral-500'
                        }`}
                      >
                        {c.lastMessage?.senderId === user?.uid && 'You: '}
                        {c.lastMessage?.content || 'No messages yet'}
                      </p>
                      {c.unreadCount > 0 && (
                        <Circle size={8} className="text-red-500 fill-current flex-shrink-0 ml-2" />
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {conversations.length > 0 && (
          <div className="px-6 py-3 bg-neutral-50 border-t border-neutral-200">
            <div className="flex items-center justify-between text-sm text-neutral-600">
              <span>
                {filteredConversations.length} of {conversations.length} conversations
                {searchTerm && ` matching "${searchTerm}"`}
              </span>
              {getTotalUnreadCount() > 0 && (
                <span className="font-medium">
                  {getTotalUnreadCount()} unread message{getTotalUnreadCount() !== 1 ? 's' : ''}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {selectedRecipient && (
        <MessageModal
          isOpen={!!selectedRecipient}
          onClose={() => setSelectedRecipient(null)}
          recipient={selectedRecipient}
        />
      )}
    </>
  );
};

export default MessagesInbox;
