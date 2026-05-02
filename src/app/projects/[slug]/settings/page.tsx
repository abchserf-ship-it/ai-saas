'use client';

import React from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Layout, Settings, ShoppingBag, Database, Save, ArrowLeft, Loader2 } from 'lucide-react';

export default function SettingsPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  
  const slug = params.slug as string;
  const userId = searchParams.get('userId') || '';

  const { data: project, isLoading, error: projectError } = useQuery({
    queryKey: ['project', slug],
    queryFn: async () => {
      const res = await fetch(`/api/projects/${slug}`);
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to fetch project');
      }
      return res.json();
    }
  });

  const mutation = useMutation({
    mutationFn: async (integrations: any) => {
      const res = await fetch(`/api/projects/${slug}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId
        },
        body: JSON.stringify({ integrations })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Update failed');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', slug] });
    }
  });

  if (isLoading) return <div className="p-8 flex items-center gap-2"><Loader2 className="animate-spin" size={20} /> Loading settings...</div>;

  if (projectError || !project || !project.integrations) {
    return (
      <div className="p-8 text-center space-y-4">
        <div className="text-red-500 font-bold">Error Loading Settings</div>
        <p className="text-sm text-zinc-500">{(projectError as any)?.message || 'Project data is incomplete.'}</p>
        <button onClick={() => router.push(`/projects?userId=${userId}`)} className="text-purple-600 font-bold underline">Back to Projects</button>
      </div>
    );
  }

  const toggleIntegration = (key: 'shopify' | 'crm') => {
    const newIntegrations = {
      ...project.integrations,
      [key]: !project.integrations[key]
    };
    mutation.mutate(newIntegrations);
  };

  return (
    <div className="flex h-screen bg-zinc-50 dark:bg-black">
      {/* Shared Sidebar */}
      <aside className="w-64 bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800 flex flex-col">
        <div className="p-6 flex items-center gap-2">
          <button onClick={() => router.push(`/projects?userId=${userId}`)} className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded">
            <ArrowLeft size={16} />
          </button>
          <span className="font-black italic text-purple-600">AETHER</span>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          <SidebarLink href={`/projects/${slug}/dashboard?userId=${userId}`} icon={<Layout size={18} />} label="Dashboard" />
          <SidebarLink href={`/projects/[slug]/chat?userId=${userId}`} icon={<Database size={18} />} label="AI Chat" />
          <SidebarLink href={`/projects/${slug}/settings?userId=${userId}`} icon={<Settings size={18} />} label="Settings" active />
        </nav>
      </aside>

      <main className="flex-1 p-8 md:p-16 overflow-y-auto">
        <div className="max-w-3xl space-y-12">
          <div className="space-y-2">
            <h1 className="text-4xl font-black">Integrations & Controls</h1>
            <p className="text-zinc-500">Configure which data sources are accessible to your AI Assistant.</p>
          </div>

          <div className="grid gap-6">
            <IntegrationCard 
              icon={<ShoppingBag size={24} />}
              title="Shopify Integration"
              desc="Allow AI to access order history, revenue data, and customer purchase patterns."
              enabled={project.integrations.shopify}
              onToggle={() => toggleIntegration('shopify')}
              loading={mutation.isPending}
            />
            
            <IntegrationCard 
              icon={<Database size={24} />}
              title="CRM Connector"
              desc="Sync customer profiles, lead status, and interaction logs with the AI context."
              enabled={project.integrations.crm}
              onToggle={() => toggleIntegration('crm')}
              loading={mutation.isPending}
            />
          </div>

          <div className="p-6 bg-purple-50 dark:bg-purple-900/10 border border-purple-100 dark:border-purple-900/30 rounded-2xl">
            <h4 className="font-bold text-purple-900 dark:text-purple-400 mb-2">Architectural Note</h4>
            <p className="text-sm text-purple-700 dark:text-purple-300/70 leading-relaxed">
              Toggling these integrations updates the <strong>Project Model</strong> in MongoDB. 
              The <strong>AIService</strong> immediately reflects these changes by modifying the system prompt and gating mock data injection.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

const IntegrationCard = ({ icon, title, desc, enabled, onToggle, loading }: any) => (
  <div className={`p-6 rounded-2xl border transition-all ${
    enabled 
      ? 'bg-white dark:bg-zinc-900 border-purple-200 dark:border-purple-800' 
      : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800'
  }`}>
    <div className="flex items-start justify-between">
      <div className="flex gap-4">
        <div className={`p-3 rounded-xl ${enabled ? 'bg-purple-100 text-purple-600' : 'bg-zinc-200 text-zinc-500'}`}>
          {icon}
        </div>
        <div className="space-y-1">
          <h3 className="font-bold text-lg">{title}</h3>
          <p className="text-sm text-zinc-500 max-w-md">{desc}</p>
        </div>
      </div>
      <button 
        disabled={loading}
        onClick={onToggle}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
          enabled ? 'bg-purple-600' : 'bg-zinc-300 dark:bg-zinc-700'
        }`}
      >
        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          enabled ? 'translate-x-6' : 'translate-x-1'
        }`} />
      </button>
    </div>
  </div>
);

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
