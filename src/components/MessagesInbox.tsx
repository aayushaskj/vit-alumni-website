import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, User, Circle, Search, Filter } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  doc, 
  getDoc,
  orderBy
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import MessageModal from './MessageModal';

interface Message {
  senderId: string;
  text: string;
  timestamp: any;
  read: boolean;
}

interface ConversationData {
  id: string;
  participants: string[];
  messages: Message[];
  lastMessage?: Message;
  updatedAt: any;
  otherUser: {
    id: string;
    fullName: string;
    photo?: string;
  };
  unreadCount: number;
}

const MessagesInbox: React.FC = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<ConversationData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterUnread, setFilterUnread] = useState(false);
  const [selectedRecipient, setSelectedRecipient] = useState<{
    id: string;
    fullName: string;
    photo?: string;
  } | null>(null);

  useEffect(() => {
    if (!user) return;

    const fetchConversations = () => {
      try {
        const q = query(
          collection(db, 'messages'),
          where('participants', 'array-contains', user.id),
          orderBy('updatedAt', 'desc')
        );

        const unsubscribe = onSnapshot(q, 
          async (snapshot) => {
            const conversationPromises = snapshot.docs.map(async (docSnapshot) => {
              const data = docSnapshot.data();
              const otherUserId = data.participants.find((id: string) => id !== user.id);
              
              // Get other user's profile
              let otherUser = {
                id: otherUserId,
                fullName: 'Unknown User',
                photo: ''
              };

              try {
                const userDoc = await getDoc(doc(db, 'users', otherUserId));
                if (userDoc.exists()) {
                  const userData = userDoc.data();
                  otherUser = {
                    id: otherUserId,
                    fullName: userData.fullName || 'Unknown User',
                    photo: userData.photo || ''
                  };
                }
              } catch (error) {
                console.error('Error fetching user data:', error);
              }

              // Count unread messages
              const unreadCount = data.messages?.filter(
                (msg: Message) => msg.senderId !== user.id && !msg.read
              ).length || 0;

              return {
                id: docSnapshot.id,
                participants: data.participants,
                messages: data.messages || [],
                lastMessage: data.lastMessage,
                updatedAt: data.updatedAt,
                otherUser,
                unreadCount
              };
            });

            const conversationsData = await Promise.all(conversationPromises);
            
            // Sort by last message timestamp
            conversationsData.sort((a, b) => {
              const aTime = a.lastMessage?.timestamp?.toMillis?.() || 0;
              const bTime = b.lastMessage?.timestamp?.toMillis?.() || 0;
              return bTime - aTime;
            });

            setConversations(conversationsData);
            setLoading(false);
          },
          (error) => {
            console.error('Error fetching conversations:', error);
            if (error.code === 'permission-denied') {
              console.log('Permission denied for messages collection');
              setConversations([]);
            }
            setLoading(false);
          }
        );

        return unsubscribe;
      } catch (error: any) {
        console.error('Error setting up conversation listener:', error);
        setLoading(false);
        if (error.code === 'permission-denied') {
          console.log('Permission denied - unable to access messages');
          setConversations([]);
        }
        return () => {};
      }
    };

    const unsubscribe = fetchConversations();
    
    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [user]);

  // Filter conversations based on search and unread filter
  const filteredConversations = conversations.filter(conversation => {
    const matchesSearch = searchTerm === '' || 
      conversation.otherUser.fullName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesUnreadFilter = !filterUnread || conversation.unreadCount > 0;
    
    return matchesSearch && matchesUnreadFilter;
  });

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

  const openChat = (otherUser: { id: string; fullName: string; photo?: string }) => {
    setSelectedRecipient(otherUser);
  };

  const getTotalUnreadCount = () => {
    return conversations.reduce((total, conv) => total + conv.unreadCount, 0);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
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
            
            {/* Search and Filter Controls */}
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400" size={16} />
                <input
                  type="text"
                  placeholder="Search conversations..."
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
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <p className="text-neutral-600">Loading conversations...</p>
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="p-8 text-center">
              <MessageSquare size={48} className="mx-auto mb-4 text-neutral-300" />
              <h3 className="text-lg font-semibold mb-2">
                {searchTerm || filterUnread ? 'No matching conversations' : 'No messages yet'}
              </h3>
              <p className="text-neutral-600">
                {searchTerm || filterUnread 
                  ? 'Try adjusting your search or filters'
                  : 'Start connecting with fellow alumni to begin conversations'
                }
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
            filteredConversations.map((conversation) => (
              <motion.div
                key={conversation.id}
                className={`p-4 hover:bg-neutral-50 cursor-pointer transition-colors ${
                  conversation.unreadCount > 0 ? 'bg-blue-50/30' : ''
                }`}
                whileHover={{ x: 4 }}
                onClick={() => openChat(conversation.otherUser)}
              >
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-neutral-200 border-2 border-white shadow-sm">
                      {conversation.otherUser.photo ? (
                        <img 
                          src={conversation.otherUser.photo} 
                          alt={conversation.otherUser.fullName} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-primary-100">
                          <User size={20} className="text-primary-600" />
                        </div>
                      )}
                    </div>
                    {conversation.unreadCount > 0 && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center border-2 border-white">
                        <span className="text-white text-xs font-semibold">
                          {conversation.unreadCount > 9 ? '9+' : conversation.unreadCount}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className={`font-medium truncate ${
                        conversation.unreadCount > 0 ? 'text-neutral-900 font-semibold' : 'text-neutral-700'
                      }`}>
                        {conversation.otherUser.fullName}
                      </h3>
                      <span className={`text-xs flex-shrink-0 ${
                        conversation.unreadCount > 0 ? 'text-neutral-600 font-medium' : 'text-neutral-500'
                      }`}>
                        {formatTime(conversation.lastMessage?.timestamp)}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between mt-1">
                      <p className={`text-sm truncate ${
                        conversation.unreadCount > 0 ? 'text-neutral-900 font-semibold' : 'text-neutral-500'
                      }`}>
                        {conversation.lastMessage?.senderId === user?.id && 'You: '}
                        {conversation.lastMessage?.text || 'No messages yet'}
                      </p>
                      {conversation.unreadCount > 0 && (
                        <Circle size={8} className="text-red-500 fill-current flex-shrink-0 ml-2" />
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
        
        {/* Conversation Stats */}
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