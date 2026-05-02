'use client';

import React from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { DashboardRenderer } from '@/components/DashboardRenderer';
import { Layout, Database, Settings, ArrowLeft } from 'lucide-react';

export default function DashboardPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const slug = params.slug as string;
  const userId = searchParams.get('userId') || '';

  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboardConfig', slug],
    queryFn: async () => {
      const response = await fetch(`/api/dashboard/config?slug=${slug}`, {
        headers: { 'x-user-id': userId }
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to fetch config');
      }
      return response.json();
    },
    enabled: !!slug && !!userId
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center p-8 bg-red-50 text-red-600 rounded-lg border border-red-200">
          <h2 className="text-xl font-bold">Error Loading Dashboard</h2>
          <p>{(error as any).message}</p>
          <button onClick={() => router.push(`/projects?userId=${userId}`)} className="mt-4 text-sm font-bold underline">
            Back to Project Selector
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-zinc-50 dark:bg-black overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800 flex flex-col">
        <div className="p-6 flex items-center gap-2">
          <button onClick={() => router.push(`/projects?userId=${userId}`)} className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded">
            <ArrowLeft size={16} />
          </button>
          <span className="font-black italic text-purple-600">AETHER</span>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          <SidebarLink href={`/projects/${slug}/dashboard?userId=${userId}`} icon={<Layout size={18} />} label="Dashboard" active />
          <SidebarLink href={`/projects/${slug}/chat?userId=${userId}`} icon={<Database size={18} />} label="AI Chat" />
          <SidebarLink href={`/projects/${slug}/settings?userId=${userId}`} icon={<Settings size={18} />} label="Settings" />
        </nav>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between px-8">
          <div className="space-y-0.5">
            <h2 className="text-sm font-bold">Admin Dashboard</h2>
            <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-tight">Project: {slug}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-white text-xs font-bold">
              AD
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          {data && <DashboardRenderer config={data.config} projectId={data.project._id} userId={userId} />}
        </div>
      </main>
    </div>
  );
}

const SidebarLink = ({ href, icon, label, active = false }: any) => (
  <a 
    href={href}
    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
      active 
        ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20' 
        : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900'
    }`}
  >
    {icon}
    {label}
  </a>
);
