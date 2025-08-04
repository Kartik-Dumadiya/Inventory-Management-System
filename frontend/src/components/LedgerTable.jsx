import React, { useState, useEffect } from 'react';
import { fetchProductLedger } from '../api/ledger';
import { Clock, Plus, Minus, Package, RefreshCw, AlertCircle, Search, Filter } from 'lucide-react';

const LedgerTable = ({ productId, compact = true }) => {
  const [ledger, setLedger] = useState([]);
  const [filteredLedger, setFilteredLedger] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterReason, setFilterReason] = useState('all');

  useEffect(() => {
    if (productId) {
      loadLedger();
    }
  }, [productId]);

  useEffect(() => {
    filterTransactions();
  }, [ledger, searchTerm, filterReason]);

  const loadLedger = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetchProductLedger(productId);
      const dataArray = response.data || [];
      setLedger(dataArray);
    } catch (error) {
      console.error('Failed to load ledger:', error);
      setError(error.message);
      setLedger([]);
    } finally {
      setLoading(false);
    }
  };

  const filterTransactions = () => {
    let filtered = ledger.filter(transaction => {
      const matchesSearch = transaction.reason.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (transaction.notes && transaction.notes.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesFilter = filterReason === 'all' || transaction.reason === filterReason;
      
      return matchesSearch && matchesFilter;
    });

    setFilteredLedger(filtered);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatQuantityChange = (change) => {
    const numChange = parseInt(change);
    return numChange > 0 ? `${numChange}` : `${numChange.toString().replace('-', '')}`;
  };

  const getQuantityChangeStyle = (change) => {
    const numChange = parseInt(change);
    return numChange > 0 ? 'text-green-400' : 'text-red-400';
  };

  const getQuantityIcon = (change) => {
    const numChange = parseInt(change);
    return numChange > 0 ? Plus : Minus;
  };

  const getReasonStyle = (reason) => {
    const styles = {
      'SALE': 'bg-red-500/20 text-red-300 border-red-500/30',
      'SHIPMENT_IN': 'bg-green-500/20 text-green-300 border-green-500/30',
      'SPOILAGE': 'bg-orange-500/20 text-orange-300 border-orange-500/30',
      'INVENTORY_ADJUSTMENT': 'bg-blue-500/20 text-blue-300 border-blue-500/30',
      'RETURN': 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    };
    return styles[reason] || 'bg-slate-500/20 text-slate-300 border-slate-500/30';
  };

  const getUniqueReasons = () => {
    const reasons = [...new Set(ledger.map(item => item.reason))];
    return reasons;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-700 border-t-purple-500 mx-auto mb-4"></div>
          <p className="text-slate-400 text-sm">Loading transaction history...</p>
          <p className="text-slate-500 text-xs mt-1">Fetching recent activity</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="bg-slate-700/50 rounded-xl p-6 max-w-sm mx-auto">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">Unable to Load History</h3>
          <p className="text-red-400 text-sm mb-4">Failed to load transaction data</p>
          <button 
            onClick={loadLedger}
            className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-medium px-4 py-2.5 rounded-lg text-sm flex items-center gap-2 mx-auto transition-all duration-200"
          >
            <RefreshCw className="w-4 h-4" />
            Retry Loading
          </button>
        </div>
      </div>
    );
  }

  const safeLedger = Array.isArray(filteredLedger) ? filteredLedger : [];

  if (ledger.length === 0) {
    return (
      <div className="text-center py-16">
        <Package className="w-16 h-16 text-slate-500 mx-auto mb-4 opacity-30" />
        <h3 className="text-lg font-semibold text-slate-300 mb-2">No Transaction History</h3>
        <p className="text-slate-400 text-sm">No transactions recorded for this product</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Search and Filter Header */}
      <div className="p-4 border-b border-slate-700/50 flex-shrink-0">
        <div className="flex gap-3 mb-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 text-white placeholder-slate-400 text-sm"
            />
          </div>

          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
            <select
              value={filterReason}
              onChange={(e) => setFilterReason(e.target.value)}
              className="pl-10 pr-8 py-2 bg-slate-700/50 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 text-white text-sm appearance-none cursor-pointer min-w-[120px]"
            >
              <option value="all">All Types</option>
              {getUniqueReasons().map(reason => (
                <option key={reason} value={reason}>
                  {reason.replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={loadLedger}
            className="text-slate-400 hover:text-purple-400 transition-colors duration-200 p-2 hover:bg-slate-600/50 rounded-lg"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <div className="text-xs text-slate-400">
          Showing {safeLedger.length} of {ledger.length} transactions
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto">
          <table className="min-w-full">
            <thead className="bg-slate-700/50 sticky top-0 z-10">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Date & Time
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Transaction Type
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Quantity
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Notes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {safeLedger.map((movement) => {
                const QuantityIcon = getQuantityIcon(movement.quantity_change);
                
                return (
                  <tr key={movement.movement_id} className="hover:bg-slate-700/20 transition-all duration-200 group">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <div className="text-xs text-slate-300">
                          {formatDate(movement.created_at)}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${getReasonStyle(movement.reason)}`}>
                        {movement.reason.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className={`flex items-center gap-1.5 text-sm font-bold ${getQuantityChangeStyle(movement.quantity_change)}`}>
                        <QuantityIcon className="w-4 h-4" />
                        {formatQuantityChange(movement.quantity_change)} units
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs text-slate-400 max-w-40 truncate" title={movement.notes || 'No additional notes'}>
                        {movement.notes || 'No additional notes'}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {safeLedger.length === 0 && ledger.length > 0 && (
            <div className="text-center py-12">
              <Search className="w-12 h-12 text-slate-500 mx-auto mb-4 opacity-50" />
              <h3 className="text-md font-semibold text-slate-300 mb-2">No Matching Transactions</h3>
              <p className="text-slate-400 text-sm">Try adjusting your search or filter criteria</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LedgerTable;