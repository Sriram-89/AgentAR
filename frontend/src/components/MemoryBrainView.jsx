import React from 'react';
import { Brain } from 'lucide-react';

export default function MemoryBrainView({ activityFeed }) {
  return (
    <div className="bg-white p-8 rounded-xl border border-dashed border-indigo-300 text-center space-y-3">
      <Brain className="w-10 h-10 text-indigo-600 mx-auto" />
      <h2 className="text-xl font-bold text-slate-900">
        Tab 3: Hindsight Memory Brain (Person 5 Module)
      </h2>
      <p className="text-sm text-slate-600 max-w-lg mx-auto">
        Person 5 (<code>feat/memory-visualizer</code>) will mount the Sprint 1 vs. Sprint 5
        comparison toggle and persistent memory stream here. Currently receiving{' '}
        <strong>{activityFeed.length}</strong> live memory events from App.jsx.
      </p>
    </div>
  );
}
