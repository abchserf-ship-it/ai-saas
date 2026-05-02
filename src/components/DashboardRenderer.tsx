'use client';

import React from 'react';
import { StatsWidget } from './widgets/StatsWidget';
import { ChatWidget } from './widgets/ChatWidget';

interface Section {
  type: string;
  title: string;
  widgets: string[];
  order: number;
}

interface DashboardRendererProps {
  config: {
    sections: Section[];
  };
  projectId: string;
  userId: string;
}

export const DashboardRenderer: React.FC<DashboardRendererProps> = ({ config, projectId, userId }) => {
  const sortedSections = [...config.sections].sort((a, b) => a.order - b.order);

  return (
    <div className="grid gap-6 p-6">
      {sortedSections.map((section, idx) => (
        <section key={idx} className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{section.title}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {section.widgets.map((widget, wIdx) => {
              if (widget === 'SHOPIFY_STATS' || widget === 'CRM_SUMMARY') {
                return <StatsWidget key={wIdx} type={widget} />;
              }
              if (widget === 'CHAT_WIDGET') {
                return <ChatWidget key={wIdx} projectId={projectId} userId={userId} />;
              }
              return <div key={wIdx} className="p-4 bg-gray-100 dark:bg-gray-800 rounded">Unknown Widget: {widget}</div>;
            })}
          </div>
        </section>
      ))}
    </div>
  );
};
