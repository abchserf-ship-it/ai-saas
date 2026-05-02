import { useQuery } from '@tanstack/react-query';

export function useDashboardConfig(projectId: string, userId: string) {
  return useQuery({
    queryKey: ['dashboardConfig', projectId],
    queryFn: async () => {
      const response = await fetch(`/api/dashboard/config?projectId=${projectId}`, {
        headers: { 'x-user-id': userId }
      });
      if (!response.ok) throw new Error('Failed to fetch config');
      return response.json();
    },
    enabled: !!projectId && !!userId
  });
}
