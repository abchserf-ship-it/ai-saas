'use client';

import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageSquare, Plus, Search, Clock } from 'lucide-react';

export const ChatSidebar = ({ projectId, userId, activeConversationId, onSelect }: any) => {
  const queryClient = useQueryClient();

  const { data: conversations, isLoading, error } = useQuery({
    queryKey: ['conversations', projectId],
    queryFn: async () => {
      const res = await fetch(`/api/conversations?projectId=${projectId}`, {
        headers: { 'x-user-id': userId }
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to fetch history');
      }
      return res.json();
    },
    enabled: !!projectId && !!userId
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId
        },
        body: JSON.stringify({ projectId })
      });
      return res.json();
    },
    onSuccess: (newConv) => {
      queryClient.invalidateQueries({ queryKey: ['conversations', projectId] });
      onSelect(newConv._id);
    }
  });

  return (
    <div className="w-80 bg-zinc-50 dark:bg-zinc-900/50 border-r border-zinc-200 dark:border-zinc-800 flex flex-col h-full">
      <div className="p-4 space-y-4">
        <button 
          onClick={() => createMutation.mutate()}
          disabled={createMutation.isPending}
          className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-purple-500/20"
        >
          <Plus size={18} />
          New Conversation
        </button>

        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input 
            type="text" 
            placeholder="Search history..."
            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        {isLoading ? (
          <div className="p-4 text-center text-xs text-zinc-500">Loading history...</div>
        ) : error ? (
          <div className="p-4 text-center text-xs text-red-500">Error loading history</div>
        ) : Array.isArray(conversations) && conversations.map((conv: any) => (
          <div 
            key={conv._id}
            onClick={() => onSelect(conv._id)}
            className={`p-3 rounded-xl flex items-start gap-3 cursor-pointer transition-all ${
              activeConversationId === conv._id 
                ? 'bg-white dark:bg-zinc-800 shadow-sm border border-zinc-200 dark:border-zinc-700' 
                : 'hover:bg-zinc-100 dark:hover:bg-zinc-800/50'
            }`}
          >
            <div className={`p-2 rounded-lg ${activeConversationId === conv._id ? 'bg-purple-100 text-purple-600' : 'bg-zinc-100 text-zinc-400'}`}>
              <MessageSquare size={16} />
            </div>
            <div className="flex-1 overflow-hidden">
              <h4 className={`text-sm font-bold truncate ${activeConversationId === conv._id ? 'text-zinc-900 dark:text-white' : 'text-zinc-500'}`}>
                ChatSession_{conv._id.slice(-4)}
              </h4>
              <p className="text-[10px] text-zinc-400 flex items-center gap-1">
                <Clock size={10} />
                {new Date(conv.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
