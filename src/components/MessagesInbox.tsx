// =====================================================================
// MessagesInbox — Stubbed during backend migration
// =====================================================================
// The original Supabase implementation is being replaced with a
// Neon + Pusher-based real-time messaging API.
// This stub keeps the build working until the new API is wired in.
// =====================================================================

import React from 'react';
import { MessageSquare } from 'lucide-react';

const MessagesInbox: React.FC = () => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
      <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
      <h3 className="text-lg font-semibold text-gray-800 mb-2">Messaging is being upgraded</h3>
      <p className="text-gray-600 text-sm max-w-md mx-auto">
        We're rolling out a faster, more reliable messaging system. Your conversations will be back online shortly.
      </p>
    </div>
  );
};

export default MessagesInbox;
