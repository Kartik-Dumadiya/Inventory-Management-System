import React, { useState, useEffect } from 'react';
import { fetchInventoryStatus } from '../api/inventory';
import { Package, TrendingUp, AlertTriangle, Activity, Zap, Settings, Plus, FileText, Download } from 'lucide-react';

const InventoryOverview = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const inventoryData = await fetchInventoryStatus();
      setInventory(inventoryData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStockSummary = () => {
    const inStock = inventory.filter(item => item.status === 'In Stock').length;
    const lowStock = inventory.filter(item => item.status === 'Low Stock').length;
    const outOfStock = inventory.filter(item => item.status === 'Out of Stock').length;
    const totalStock = inventory.reduce((sum, item) => sum + parseInt(item.current_stock || 0), 0);
    const totalProducts = inventory.length;
    
    return { inStock, lowStock, outOfStock, totalStock, totalProducts };
  };

  const { inStock, lowStock, outOfStock, totalStock, totalProducts } = getStockSummary();

  if (loading) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl p-6 h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-700 border-t-blue-500 mx-auto mb-3"></div>
          <p className="text-slate-400 text-sm">Loading overview...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl h-full flex flex-col">
      <div className="p-5 flex-1 overflow-y-auto">
        <div className="space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-400" />
              Warehouse Overview
            </h2>
            <button
              onClick={loadData}
              className="text-slate-400 hover:text-blue-400 transition-colors duration-200 p-1.5 hover:bg-slate-700/50 rounded-lg"
            >
              <Activity className="w-4 h-4" />
            </button>
          </div>

          {/* Stock Status Cards */}
          <div className="space-y-3">
            <div className="bg-gradient-to-r from-green-500/20 to-emerald-600/20 border border-green-500/30 rounded-xl p-4 transition-transform duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-green-300 text-sm font-medium">In Stock</div>
                  <div className="text-2xl font-bold text-white">{inStock}</div>
                  <div className="text-green-400 text-xs">Available Products</div>
                </div>
                <Package className="w-8 h-8 text-green-400" />
              </div>
            </div>

            <div className="bg-gradient-to-r from-yellow-500/20 to-orange-600/20 border border-yellow-500/30 rounded-xl p-4 transition-transform duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-yellow-300 text-sm font-medium">Low Stock</div>
                  <div className="text-2xl font-bold text-white">{lowStock}</div>
                  <div className="text-yellow-400 text-xs">Need Restocking</div>
                </div>
                <TrendingUp className="w-8 h-8 text-yellow-400" />
              </div>
            </div>

            <div className="bg-gradient-to-r from-red-500/20 to-pink-600/20 border border-red-500/30 rounded-xl p-4 transition-transform duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-red-300 text-sm font-medium">Out of Stock</div>
                  <div className="text-2xl font-bold text-white">{outOfStock}</div>
                  <div className="text-red-400 text-xs">Urgent Action</div>
                </div>
                <AlertTriangle className="w-8 h-8 text-red-400" />
              </div>
            </div>

            <div className="bg-gradient-to-r from-purple-500/20 to-indigo-600/20 border border-purple-500/30 rounded-xl p-4 transition-transform duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-purple-300 text-sm font-medium">Total Units</div>
                  <div className="text-2xl font-bold text-white">{totalStock.toLocaleString()}</div>
                  <div className="text-purple-400 text-xs">In Warehouse</div>
                </div>
                <Activity className="w-8 h-8 text-purple-400" />
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-slate-700/30 rounded-xl p-4 border border-slate-600/30">
            <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <Settings className="w-4 h-4 text-slate-400" />
              Quick Stats
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Total Products</span>
                <span className="text-white font-semibold">{totalProducts}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Stock Turnover</span>
                <span className="text-green-400 font-semibold">Active</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Last Updated</span>
                <span className="text-slate-300">{new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default InventoryOverview;