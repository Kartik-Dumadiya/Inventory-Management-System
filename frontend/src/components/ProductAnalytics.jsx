import React, { useState } from 'react';
import SalesChart from './SalesChart';
import LedgerTable from './LedgerTable';
import { BarChart3, Clock, TrendingUp, Activity } from 'lucide-react';

const ProductAnalytics = ({ product }) => {
  const [activeTab, setActiveTab] = useState('analytics'); // 'analytics' or 'transactions'

  const tabs = [
    {
      id: 'analytics',
      label: 'Sales Analytics',
      icon: BarChart3,
      color: 'blue'
    },
    {
      id: 'transactions',
      label: 'Transaction History',
      icon: Clock,
      color: 'purple'
    }
  ];

  return (
    <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl h-full flex flex-col">
      {/* Tab Header */}
      <div className="p-5 border-b border-slate-700/50 flex-shrink-0">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-green-400" />
            Product Analytics
          </h3>
          <div className="text-xs text-slate-400 bg-slate-700/50 px-3 py-1.5 rounded-lg">
            Real-time Data
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-slate-700/30 p-1 rounded-lg">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium ${
                  activeTab === tab.id
                    ? `bg-${tab.color}-600/20 text-${tab.color}-400 border border-${tab.color}-500/60`
                    : 'text-slate-400 hover:text-slate-300 hover:bg-slate-600/30'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'analytics' && (
          <div className="h-full p-5">
            <SalesChart productId={product.product_id} compact={false} />
          </div>
        )}

        {activeTab === 'transactions' && (
          <div className="h-full">
            <LedgerTable productId={product.product_id} compact={true} />
          </div>
        )}
      </div>

      {/* Tab Indicator/Stats */}
      <div className="px-5 py-3 border-t border-slate-700/50 bg-slate-700/20 flex-shrink-0">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-4">
            {activeTab === 'analytics' && (
              <>
                <span className="flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-green-400" />
                  Sales Tracking
                </span>
                <span>Last 7 Days</span>
              </>
            )}
            {activeTab === 'transactions' && (
              <>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-purple-400" />
                  Transaction Log
                </span>
                <span>Recent Activity</span>
              </>
            )}
          </div>
          <div className="text-slate-500">
            Updated: {new Date().toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductAnalytics;