import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchInventoryStatus } from '../api/inventory';
import StatusBadge from './StatusBadge';
import { Package, Search, Eye, MoreHorizontal, ArrowUpDown, Filter, RefreshCw } from 'lucide-react';

const InventoryTable = () => {
  const [inventory, setInventory] = useState([]);
  const [filteredInventory, setFilteredInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortField, setSortField] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const navigate = useNavigate();

  useEffect(() => {
    loadInventory();
  }, []);

  useEffect(() => {
    filterAndSortData();
  }, [inventory, searchTerm, filterStatus, sortField, sortOrder]);

  const loadInventory = async () => {
    try {
      setLoading(true);
      const data = await fetchInventoryStatus();
      setInventory(data);
    } catch (error) {
      console.error('Failed to load inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortData = () => {
    let filtered = inventory.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.category.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilter = filterStatus === 'all' || item.status === filterStatus;
      
      return matchesSearch && matchesFilter;
    });

    filtered.sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      if (sortField === 'current_stock') {
        aValue = parseInt(aValue);
        bValue = parseInt(bValue);
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    setFilteredInventory(filtered);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleRowClick = (productId) => {
    navigate(`/product/${productId}`);
  };

  if (loading) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-700 border-t-blue-500 mx-auto mb-4"></div>
          <p className="text-slate-400">Loading inventory data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl h-full flex flex-col">
      {/* Header - Fixed Section */}
      <div className="p-4 border-b border-slate-700/50 flex-shrink-0">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white flex items-center gap-3">
            <Package className="w-5 h-5 text-blue-400" />
            Product Inventory
          </h2>
          <div className="flex items-center gap-3">
            <div className="text-sm text-slate-400 bg-slate-700/50 px-3 py-1.5 rounded-lg">
              {filteredInventory.length} of {inventory.length} items
            </div>
            <button
              onClick={loadInventory}
              className="text-slate-400 hover:text-blue-400 transition-colors duration-200 p-1.5 hover:bg-slate-700/50 rounded-lg"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search products, SKU, or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-700/50 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-white placeholder-slate-400 text-sm"
            />
          </div>

          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="pl-10 pr-8 py-2.5 bg-slate-700/50 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-white text-sm appearance-none cursor-pointer min-w-[140px]"
            >
              <option value="all">All Status</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Table Header - Fixed */}
        <div className="bg-slate-700/50 border-b border-slate-600/30 flex-shrink-0">
          <div className="grid grid-cols-12 gap-0">
            <div 
              className="col-span-4 px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-300 transition-colors"
              onClick={() => handleSort('name')}
            >
              <div className="flex items-center gap-1">
                Product
                <ArrowUpDown className="w-3 h-3" />
              </div>
            </div>
            <div 
              className="col-span-2 px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-300 transition-colors"
              onClick={() => handleSort('sku')}
            >
              <div className="flex items-center gap-1">
                SKU
                <ArrowUpDown className="w-3 h-3" />
              </div>
            </div>
            <div 
              className="col-span-2 px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-300 transition-colors"
              onClick={() => handleSort('category')}
            >
              <div className="flex items-center gap-1">
                Category
                <ArrowUpDown className="w-3 h-3" />
              </div>
            </div>
            <div 
              className="col-span-1 px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-300 transition-colors"
              onClick={() => handleSort('current_stock')}
            >
              <div className="flex items-center gap-1">
                Stock
                <ArrowUpDown className="w-3 h-3" />
              </div>
            </div>
            <div className="col-span-2 px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Status
            </div>
            <div className="col-span-1 px-4 py-3 text-center text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Actions
            </div>
          </div>
        </div>

        {/* Scrollable Table Body */}
        <div 
          className="flex-1 overflow-y-auto"
          style={{ 
            maxHeight: '432px',
            minHeight: '432px',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }}
        >
          <style>
            {`
              .flex-1.overflow-y-auto::-webkit-scrollbar {
                display: none;
              }
            `}
          </style>
          <div className="divide-y divide-slate-700/30">
            {filteredInventory.map((item) => (
              <div
                key={item.product_id}
                className="grid grid-cols-12 gap-0 hover:bg-slate-700/20 transition-all duration-200 cursor-pointer group"
                style={{ minHeight: '48px' }}
                onClick={() => handleRowClick(item.product_id)}
              >
                {/* Product Column */}
                <div className="col-span-4 px-4 py-2 flex items-center">
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Package className="w-4 h-4 text-white" />
                    </div>
                    <div className="text-white font-medium group-hover:text-blue-400 transition-colors duration-200 text-sm truncate">
                      {item.name}
                    </div>
                  </div>
                </div>

                {/* SKU Column */}
                <div className="col-span-2 px-4 py-2 flex items-center">
                  <div className="text-slate-300 font-mono text-xs bg-slate-700/30 px-2 py-1 rounded inline-block">
                    {item.sku}
                  </div>
                </div>

                {/* Category Column */}
                <div className="col-span-2 px-4 py-2 flex items-center">
                  <div className="text-slate-400 text-sm truncate">{item.category}</div>
                </div>

                {/* Stock Column */}
                <div className="col-span-1 px-4 py-2 flex items-center">
                  <div className="text-white font-bold text-base">{item.current_stock}</div>
                </div>

                {/* Status Column */}
                <div className="col-span-2 px-4 py-2 flex items-center">
                  <StatusBadge status={item.status} size="sm" />
                </div>

                {/* Actions Column */}
                <div className="col-span-1 px-4 py-2 flex items-center justify-center">
                  <button 
                    className="text-slate-400 hover:text-blue-400 transition-colors duration-200 opacity-100 p-1.5 hover:bg-slate-600/50 rounded"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRowClick(item.product_id);
                    }}
                    title="View Details"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            {/* Empty State */}
            {filteredInventory.length === 0 && (
              <div className="text-center py-16">
                <Package className="w-16 h-16 text-slate-500 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-semibold text-slate-300 mb-2">No Products Found</h3>
                <p className="text-slate-400">No products match your current search and filter criteria</p>
              </div>
            )}
          </div>
        </div>

        {/* Scroll Indicator */}
        {filteredInventory.length > 9 && (
          <div className="bg-slate-700/30 border-t border-slate-600/30 px-4 py-2 flex items-center justify-center flex-shrink-0">
            <div className="text-xs text-slate-400 flex items-center gap-2">
              <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce"></div>
              <span>Scroll to view {filteredInventory.length - 9} more items</span>
              <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InventoryTable;