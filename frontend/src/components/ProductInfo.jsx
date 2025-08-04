import React from 'react';
import { Package, Tag, Hash, Activity, Calendar, AlertTriangle, CheckCircle, XCircle, TrendingUp, DollarSign } from 'lucide-react';

const ProductInfo = ({ product }) => {
  const getStockStatus = () => {
    const stock = parseInt(product.current_stock);
    const threshold = parseInt(product.low_stock_threshold);
    
    if (stock <= 0) return { 
      status: 'Out of Stock', 
      color: 'red', 
      bgColor: 'red-500/20', 
      borderColor: 'red-500/30',
      icon: XCircle
    };
    if (stock <= threshold) return { 
      status: 'Low Stock', 
      color: 'yellow', 
      bgColor: 'yellow-500/20', 
      borderColor: 'yellow-500/30',
      icon: AlertTriangle
    };
    return { 
      status: 'In Stock', 
      color: 'green', 
      bgColor: 'green-500/20', 
      borderColor: 'green-500/30',
      icon: CheckCircle
    };
  };

  const stockStatus = getStockStatus();
  const StatusIcon = stockStatus.icon;

  return (
    <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl h-full">
      <div className="p-4 h-full">
        <div className="h-full flex flex-col space-y-4">
          {/* Header - Enhanced */}
          <div className="flex items-center justify-between flex-shrink-0">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Package className="w-6 h-6 text-blue-400" />
              Product Details
            </h2>
            <button
              className="text-slate-400 hover:text-blue-400 transition-colors duration-200 p-1.5 hover:bg-slate-700/50 rounded-lg"
            >
              <Activity className="w-5 h-5" />
            </button>
          </div>

          {/* Stock Status Card - Enhanced */}
          <div className={`bg-gradient-to-r from-${stockStatus.bgColor} border border-${stockStatus.borderColor} rounded-xl p-4 transition-transform duration-200 flex-shrink-0`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <StatusIcon className={`w-10 h-10 text-${stockStatus.color}-400`} />
                <div>
                  <div className="text-3xl font-bold text-white">{product.current_stock}</div>
                  <div className="text-sm text-slate-200 font-medium">Units Available</div>
                </div>
              </div>
              <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-bold border bg-${stockStatus.bgColor} text-${stockStatus.color}-300 border-${stockStatus.borderColor}`}>
                {stockStatus.status}
              </div>
            </div>
          </div>

          {/* Product Details - Enhanced Typography */}
          <div className="flex flex-col">
            <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
              <Tag className="w-5 h-5 text-blue-400" />
              Product Information
            </h3>
            <div className="flex flex-col gap-5">
              {/* Product Name - Full width */}
              <div className="bg-slate-700/50 rounded-xl p-4 border border-slate-600/50 hover:bg-slate-700/70 transition-colors duration-200">
                <label className="text-slate-400 text-sm font-semibold mb-2 flex items-center gap-2">
                  <Package className="w-4 h-4" />
                  Product Name
                </label>
                <div className="text-white font-bold text-lg">{product.name}</div>
              </div>

              {/* SKU Code - Full width for better readability */}
              <div className="bg-slate-700/50 rounded-xl p-4 border border-slate-600/50 hover:bg-slate-700/70 transition-colors duration-200">
                <label className="text-slate-400 text-sm font-semibold mb-2 flex items-center gap-2">
                  <Hash className="w-4 h-4" />
                  SKU Code
                </label>
                <div className="text-blue-200 font-mono bg-slate-600/50 px-3 py-2 rounded-lg text-base font-semibold">
                  {product.sku}
                </div>
              </div>

              {/* Category & Threshold - Side by side */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-700/50 rounded-xl p-4 border border-slate-600/50 hover:bg-slate-700/70 transition-colors duration-200">
                  <label className="text-slate-400 text-sm font-semibold mb-2 flex items-center gap-2">
                    <Tag className="w-4 h-4" />
                    Category
                  </label>
                  <div className="text-slate-100 text-base font-semibold">{product.category}</div>
                </div>

                <div className="bg-slate-700/50 rounded-xl p-4 border border-slate-600/50 hover:bg-slate-700/70 transition-colors duration-200">
                  <label className="text-slate-400 text-sm font-semibold mb-2 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    Threshold
                  </label>
                  <div className="text-orange-200 text-base font-bold">{product.low_stock_threshold} units</div>
                </div>
              </div>

              {/* Date Added */}
              <div className="bg-slate-700/50 rounded-xl p-4 border border-slate-600/50 hover:bg-slate-700/70 transition-colors duration-200">
                <label className="text-slate-400 text-sm font-semibold mb-2 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Date Added
                </label>
                <div className="text-slate-100 text-base font-semibold">
                  {new Date(product.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductInfo;