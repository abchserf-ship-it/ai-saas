import React from 'react';
import { ShoppingBag, Users } from 'lucide-react';

export const StatsWidget = ({ type }: { type: string }) => {
  const isShopify = type === 'SHOPIFY_STATS';
  
  return (
    <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-lg ${isShopify ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
          {isShopify ? <ShoppingBag size={24} /> : <Users size={24} />}
        </div>
        <div>
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{isShopify ? 'Shopify Sales' : 'CRM Leads'}</p>
          <h3 className="text-2xl font-bold text-zinc-900 dark:text-white">{isShopify ? '$12,450' : '842'}</h3>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <span className="text-xs font-semibold text-green-500">+12%</span>
        <span className="text-xs text-zinc-400">from last month</span>
      </div>
    </div>
  );
};
