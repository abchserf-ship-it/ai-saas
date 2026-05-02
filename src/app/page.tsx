'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, User, Zap, Globe, Lock, Loader2 } from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();
  const [demoIds, setDemoIds] = useState<{ adminId: string, memberId: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/demo')
      .then(res => res.json())
      .then(data => {
        if (!data.error) setDemoIds(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleLogin = (role: 'admin' | 'member') => {
    if (!demoIds) {
      alert('Demo data not loaded. Please ensure npm run seed has been executed.');
      return;
    }
    const selectedId = role === 'admin' ? demoIds.adminId : demoIds.memberId;
    router.push(`/projects?userId=${selectedId}`);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black text-zinc-900 dark:text-white selection:bg-purple-500/30">
      {/* Hero Section */}
      <nav className="flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
            <Zap size={18} className="text-white" />
          </div>
          <span className="text-xl font-bold tracking-tighter">AETHER_SAAS</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-500">
          <a href="#" className="hover:text-purple-600 transition-colors">Features</a>
          <a href="#" className="hover:text-purple-600 transition-colors">Architecture</a>
          <a href="#" className="hover:text-purple-600 transition-colors">Enterprise</a>
        </div>
        <button className="px-4 py-2 bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white rounded-full text-sm font-bold">
          Get Started
        </button>
      </nav>

      <main className="max-w-7xl mx-auto px-8 pt-20 pb-32">
        <div className="text-center space-y-6 max-w-3xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-[1.1]">
            The Multi-Tenant <span className="text-purple-600">AI Platform</span> for Production.
          </h1>
          <p className="text-lg text-zinc-500 dark:text-zinc-400 font-medium">
            Strict isolation. Config-driven dashboards. Integration-aware AI. 
            Experience the industry-standard SaaS architecture.
          </p>
        </div>

        {/* Demo Login Section */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <button 
            onClick={() => handleLogin('admin')}
            disabled={loading}
            className="group text-left p-8 rounded-3xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-purple-500 transition-all cursor-pointer hover:shadow-2xl hover:shadow-purple-500/10 disabled:opacity-50"
          >
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-2xl flex items-center justify-center mb-6">
              {loading ? <Loader2 className="animate-spin" /> : <Shield size={24} />}
            </div>
            <h3 className="text-2xl font-bold mb-2">Login as Admin</h3>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm leading-relaxed mb-6">
              Full access to dashboards, integration toggles, and user management.
            </p>
            <div className="flex items-center text-sm font-bold text-purple-600">
              Enter Dashboard →
            </div>
          </button>

          <button 
            onClick={() => handleLogin('member')}
            disabled={loading}
            className="group text-left p-8 rounded-3xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-blue-500 transition-all cursor-pointer hover:shadow-2xl hover:shadow-blue-500/10 disabled:opacity-50"
          >
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
              {loading ? <Loader2 className="animate-spin" /> : <User size={24} />}
            </div>
            <h3 className="text-2xl font-bold mb-2">Login as Member</h3>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm leading-relaxed mb-6">
              Focus on AI interaction and conversation management within your project.
            </p>
            <div className="flex items-center text-sm font-bold text-blue-600">
              Open AI Chat →
            </div>
          </button>
        </div>

        <div className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-12 border-t border-zinc-100 dark:border-zinc-800 pt-16">
          <Feature icon={<Globe size={20} />} title="Multi-Tenancy" desc="Strict data isolation between organizations." />
          <Feature icon={<Lock size={20} />} title="Access Control" desc="Role-based permissions enforced at the core." />
          <Feature icon={<Zap size={20} />} title="Config-Driven" desc="No-code UI updates via MongoDB metadata." />
        </div>
      </main>
    </div>
  );
}

const Feature = ({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) => (
  <div className="space-y-3">
    <div className="text-purple-600">{icon}</div>
    <h4 className="font-bold">{title}</h4>
    <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">{desc}</p>
  </div>
);
