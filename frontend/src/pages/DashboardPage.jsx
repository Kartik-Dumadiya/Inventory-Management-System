import React from 'react';
import InventoryOverview from '../components/InventoryOverview';
import InventoryTable from '../components/InventoryTable';
import { BarChart3, Clock, Activity } from 'lucide-react';

const DashboardPage = () => {
  const currentTime = new Date().toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div className="flex flex-col w-full">
      {/* Compact Header */}
      <div className="mb-4 bg-slate-800/50 backdrop-blur-xl rounded-xl p-4 border border-slate-700/50 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Inventory Dashboard</h1>
              <p className="text-slate-400 text-sm">Real-time warehouse monitoring</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-6 text-sm">
            <div className="flex items-center space-x-2 text-slate-400">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span>Live</span>
            </div>
            <div className="flex items-center space-x-2 text-slate-400 bg-slate-700/50 px-3 py-1.5 rounded-lg">
              <Clock className="w-4 h-4" />
              <span>{currentTime}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Layout - Fits remaining screen height */}
      <div className="grid grid-cols-12 gap-6 ">
        {/* Left Column - Overview (25% width) */}
        <div className="col-span-12 lg:col-span-3">
          <InventoryOverview />
        </div>

        {/* Right Column - Table (75% width) */}
        <div className="col-span-12 lg:col-span-9">
          <InventoryTable />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;