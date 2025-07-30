import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, User, Circle, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase, type Message, type Conversation, type AlumniProfile } from '../lib/supabase';
import MessageModal from './MessageModal';

interface ConversationWithDetails {
  id: string;
  participant_1: string;
  participant_2: string;
  created_at: string;
  updated_at: string;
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
    if (!user) return;

    loadConversations();
    subscribeToConversations();
  }, [user]);

  const loadConversations = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Get conversations where user is a participant
      const { data: conversationsData, error: conversationsError } = await supabase
        .from('conversations')
        .select('*')
        .or(`participant_1.eq.${user.id},participant_2.eq.${user.id}`)
        .order('updated_at', { ascending: false });

      if (conversationsError) throw conversationsError;

      if (!conversationsData || conversationsData.length === 0) {
        setConversations([]);
        setLoading(false);
        return;
      }

      // Get other participants' details and last messages
      const conversationsWithDetails = await Promise.all(
        conversationsData.map(async (conv) => {
          const otherUserId = conv.participant_1 === user.id ? conv.participant_2 : conv.participant_1;
          
          // Get other user's profile
          const { data: otherUserData, error: userError } = await supabase
            .from('alumni_profiles')
            .select('id, full_name, profile_image_url')
            .eq('id', otherUserId)
            .single();

          let otherUser = {
            id: otherUserId,
            fullName: 'Unknown User',
            photo: ''
          };

          if (!userError && otherUserData) {
            otherUser = {
              id: otherUserData.id,
              fullName: otherUserData.full_name,
              photo: otherUserData.profile_image_url || ''
            };
          }

          // Get last message
          const { data: lastMessageData } = await supabase
            .from('messages')
            .select('*')
            .eq('conversation_id', conv.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

          // Count unread messages
          const { count: unreadCount } = await supabase
            .from('messages')
            .select('*', { count: 'exact', head: true })
            .eq('conversation_id', conv.id)
            .neq('sender_id', user.id)
            .eq('is_read', false);

          return {
            ...conv,
            otherUser,
            lastMessage: lastMessageData || undefined,
            unreadCount: unreadCount || 0
          };
        })
      );

      setConversations(conversationsWithDetails);
    } catch (error) {
      console.error('Error loading conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const subscribeToConversations = () => {
    if (!user) return;

    const subscription = supabase
      .channel('conversations-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conversations',
          filter: `participant_1=eq.${user.id}`
        },
        () => loadConversations()
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conversations',
          filter: `participant_2=eq.${user.id}`
        },
        () => loadConversations()
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages'
        },
        () => loadConversations()
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  };

  // Filter conversations based on search and unread filter
  const filteredConversations = conversations.filter(conversation => {
    const matchesSearch = searchTerm === '' || 
      conversation.otherUser.fullName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesUnreadFilter = !filterUnread || conversation.unreadCount > 0;
    
    return matchesSearch && matchesUnreadFilter;
  });

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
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
          {filteredConversations.length === 0 ? (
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
                        {conversation.lastMessage ? formatTime(conversation.lastMessage.created_at) : formatTime(conversation.created_at)}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between mt-1">
                      <p className={`text-sm truncate ${
                        conversation.unreadCount > 0 ? 'text-neutral-900 font-semibold' : 'text-neutral-500'
                      }`}>
                        {conversation.lastMessage?.sender_id === user?.id && 'You: '}
                        {conversation.lastMessage?.content || 'No messages yet'}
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