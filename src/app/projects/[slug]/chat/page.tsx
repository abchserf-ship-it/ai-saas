'use client';

import React, { useState } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ChatSidebar } from '@/components/chat/ChatSidebar';
import { Send, Bot, User, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';

export default function ChatPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const slug = params.slug as string;
  const userId = searchParams.get('userId') || '';
  
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [input, setInput] = useState('');

  // 1. Fetch Project Details
  const { data: project } = useQuery({
    queryKey: ['project', slug],
    queryFn: async () => {
      const res = await fetch(`/api/projects/${slug}`);
      return res.json();
    }
  });

  // 2. Fetch Messages for active conversation
  const { data: messages, isLoading: messagesLoading, error: messagesError } = useQuery({
    queryKey: ['messages', activeConversationId],
    queryFn: async () => {
      const res = await fetch(`/api/conversations/${activeConversationId}/messages`, {
        headers: { 'x-user-id': userId }
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to fetch messages');
      }
      return res.json();
    },
    enabled: !!activeConversationId
  });

  // 3. Send Message Mutation
  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
        body: JSON.stringify({ 
          projectId: project._id, 
          conversationId: activeConversationId, 
          message 
        })
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', activeConversationId] });
      setInput('');
    }
  });

  const handleSend = () => {
    if (!input.trim() || !activeConversationId) return;
    chatMutation.mutate(input);
  };

  return (
    <div className="flex h-screen bg-white dark:bg-black overflow-hidden">
      {/* Sidebar - History */}
      {project && (
        <ChatSidebar 
          projectId={project._id} 
          userId={userId} 
          activeConversationId={activeConversationId}
          onSelect={setActiveConversationId}
        />
      )}

      {/* Main Chat Panel */}
      <div className="flex-1 flex flex-col relative">
        <header className="h-16 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between px-6 bg-white/80 dark:bg-black/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button onClick={() => router.push(`/projects?userId=${userId}`)} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
              <ArrowLeft size={18} />
            </button>
            <div>
              <h2 className="font-bold text-sm">AI Assistant</h2>
              <p className="text-[10px] text-zinc-500 font-medium tracking-wide uppercase">Tenant: {slug}</p>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {!activeConversationId ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/20 rounded-2xl flex items-center justify-center text-purple-600">
                <Bot size={32} />
              </div>
              <div className="max-w-xs space-y-2">
                <h3 className="font-bold text-lg">Ready to assist you.</h3>
                <p className="text-sm text-zinc-500">Select a conversation from the sidebar or start a new one to begin.</p>
              </div>
            </div>
          ) : messagesError ? (
            <div className="p-8 text-center text-red-500">
              <p className="font-bold">Error loading messages</p>
              <p className="text-sm">{(messagesError as any).message}</p>
            </div>
          ) : (
            <>
              {Array.isArray(messages) && messages.map((msg: any, i: number) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] md:max-w-[70%] p-4 rounded-3xl flex gap-4 ${
                    msg.role === 'user' 
                      ? 'bg-purple-600 text-white rounded-tr-none' 
                      : 'bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-tl-none'
                  }`}>
                    <div className="shrink-0 pt-1">
                      {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                    </div>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))}

              {/* Thinking Steps Overlay */}
              {chatMutation.isPending && (
                <div className="flex justify-start">
                  <div className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-3xl rounded-tl-none space-y-3 w-full max-w-[400px]">
                    <div className="flex items-center gap-2 text-xs font-bold text-zinc-400">
                      <Loader2 size={14} className="animate-spin text-purple-500" />
                      THINKING PROCESS
                    </div>
                    <div className="space-y-2">
                      <ThinkingStep label="Analyzing user intent" active />
                      <ThinkingStep label="Querying integration context" />
                      <ThinkingStep label="Generating response" />
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Input Area */}
        {activeConversationId && (
          <div className="p-4 border-t border-zinc-100 dark:border-zinc-800 bg-white dark:bg-black">
            <div className="max-w-4xl mx-auto flex gap-3">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask your AI assistant..."
                className="flex-1 px-4 py-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all"
              />
              <button 
                onClick={handleSend}
                disabled={chatMutation.isPending || !input.trim()}
                className="p-3 bg-purple-600 hover:bg-purple-700 disabled:bg-zinc-300 dark:disabled:bg-zinc-800 text-white rounded-2xl transition-all shadow-lg shadow-purple-500/10"
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const ThinkingStep = ({ label, active = false }: { label: string, active?: boolean }) => (
  <div className="flex items-center gap-2 text-xs font-medium text-zinc-500">
    {active ? <Loader2 size={12} className="animate-spin text-purple-500" /> : <CheckCircle2 size={12} className="text-zinc-300" />}
    <span className={active ? 'text-zinc-800 dark:text-zinc-200' : 'text-zinc-400'}>{label}</span>
  </div>
);
