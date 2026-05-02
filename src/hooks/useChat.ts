import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useChat(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ projectId, conversationId, message }: { projectId: string, conversationId: string, message: string }) => {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-user-id': userId
        },
        body: JSON.stringify({ projectId, conversationId, message })
      });
      if (!response.ok) throw new Error('Chat failed');
      return response.json();
    },
    onSuccess: (_, variables) => {
      // Invalidate conversation history queries if we had them
      queryClient.invalidateQueries({ queryKey: ['messages', variables.conversationId] });
    }
  });
}
