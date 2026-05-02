'use client';

import React, { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Building2, ArrowRight, LogOut, AlertCircle, Loader2 } from 'lucide-react';

function ProjectList() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const userId = searchParams.get('userId');

  const { data, isLoading, error } = useQuery({
    queryKey: ['projects', userId],
    queryFn: async () => {
      const res = await fetch(`/api/projects?userId=${userId}`);
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Identity verification failed');
      }
      return res.json();
    },
    enabled: !!userId,
    retry: false
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-950 gap-4">
        <Loader2 className="animate-spin text-purple-600" size={32} />
        <p className="text-sm font-medium text-zinc-500 animate-pulse">Authenticating Session...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-8 text-center">
        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 text-red-600 rounded-full flex items-center justify-center mb-6">
          <AlertCircle size={32} />
        </div>
        <h2 className="text-2xl font-black text-zinc-900 dark:text-white mb-2">Access Denied</h2>
        <p className="text-zinc-500 dark:text-zinc-400 max-w-sm mb-8">
          {(error as any)?.message || 'We could not find your user profile. Please try logging in again.'}
        </p>
        <button 
          onClick={() => router.push('/')} 
          className="px-6 py-3 bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white rounded-xl font-bold transition-transform hover:scale-105"
        >
          Return to Portal
        </button>
      </div>
    );
  }

  const handleSelect = (project: any) => {
    // Determine path based on role and project slug
    const path = data.user.role === 'admin' ? 'dashboard' : 'chat';
    const safeSlug = project.slug.toLowerCase().replace(/\s+/g, '-');
    router.push(`/projects/${safeSlug}/${path}?userId=${userId}`);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-8 md:p-24">
      <div className="max-w-xl mx-auto space-y-12">
        <div className="space-y-3">
          <div className="inline-block px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-full text-[10px] font-black uppercase tracking-widest">
            Identity Verified: {data.user.role}
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-zinc-900 dark:text-white tracking-tight">
            Welcome, {data.user.name}.
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 font-medium leading-relaxed">
            Please select the organization you wish to manage for this session.
          </p>
        </div>

        <div className="space-y-4">
          {data.projects.map((project: any) => (
            <button 
              key={project._id}
              onClick={() => handleSelect(project)}
              className="w-full group p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl flex items-center justify-between cursor-pointer hover:border-purple-500 transition-all hover:shadow-2xl hover:shadow-purple-500/10 text-left"
            >
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-zinc-50 dark:bg-zinc-800 rounded-2xl flex items-center justify-center text-zinc-400 group-hover:text-purple-600 group-hover:bg-purple-50 dark:group-hover:bg-purple-900/20 transition-all">
                  <Building2 size={28} />
                </div>
                <div>
                  <h3 className="font-bold text-xl text-zinc-900 dark:text-white">{project.name}</h3>
                  <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Slug: {project.slug}</p>
                </div>
              </div>
              <ArrowRight size={24} className="text-zinc-300 group-hover:text-purple-600 transition-all group-hover:translate-x-2" />
            </button>
          ))}
        </div>

        <button 
          onClick={() => router.push('/')}
          className="flex items-center gap-2 text-sm font-bold text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors pt-8 border-t border-zinc-200 dark:border-zinc-800 w-full justify-center"
        >
          <LogOut size={16} />
          Sign Out of Portal
        </button>
      </div>
    </div>
  );
}

export default function ProjectSelectorPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <ProjectList />
    </Suspense>
  );
}
