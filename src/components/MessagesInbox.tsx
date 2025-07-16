import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, User, Circle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  doc, 
  getDoc 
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
  const [selectedRecipient, setSelectedRecipient] = useState<{
    id: string;
    fullName: string;
    photo?: string;
  } | null>(null);

  useEffect(() => {
    if (!user) return;

    // Listen to conversations where user is a participant
    const conversationsRef = collection(db, 'messages');
    const q = query(
      conversationsRef,
      where('participants', 'array-contains', user.id)
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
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
    });

    return () => unsubscribe();
  }, [user]);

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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-6 border-b border-neutral-200">
          <div className="flex items-center space-x-2">
            <MessageSquare size={24} className="text-primary-600" />
            <h2 className="text-xl font-semibold">Messages</h2>
            {conversations.length > 0 && (
              <span className="bg-primary-100 text-primary-600 px-2 py-1 rounded-full text-sm">
                {conversations.length}
              </span>
            )}
          </div>
        </div>

        <div className="divide-y divide-neutral-200">
          {conversations.length === 0 ? (
            <div className="p-8 text-center">
              <MessageSquare size={48} className="mx-auto mb-4 text-neutral-300" />
              <h3 className="text-lg font-semibold mb-2">No messages yet</h3>
              <p className="text-neutral-600">
                Start connecting with fellow alumni to begin conversations
              </p>
            </div>
          ) : (
            conversations.map((conversation) => (
              <motion.div
                key={conversation.id}
                className="p-4 hover:bg-neutral-50 cursor-pointer transition-colors"
                whileHover={{ x: 4 }}
                onClick={() => openChat(conversation.otherUser)}
              >
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-neutral-200">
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
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-primary-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-semibold">
                          {conversation.unreadCount > 9 ? '9+' : conversation.unreadCount}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className={`font-medium truncate ${
                        conversation.unreadCount > 0 ? 'text-neutral-900' : 'text-neutral-700'
                      }`}>
                        {conversation.otherUser.fullName}
                      </h3>
                      <span className="text-xs text-neutral-500 flex-shrink-0">
                        {formatTime(conversation.lastMessage?.timestamp)}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between mt-1">
                      <p className={`text-sm truncate ${
                        conversation.unreadCount > 0 ? 'text-neutral-900 font-medium' : 'text-neutral-500'
                      }`}>
                        {conversation.lastMessage?.senderId === user?.id && 'You: '}
                        {conversation.lastMessage?.text || 'No messages yet'}
                      </p>
                      {conversation.unreadCount > 0 && (
                        <Circle size={8} className="text-primary-600 fill-current flex-shrink-0 ml-2" />
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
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