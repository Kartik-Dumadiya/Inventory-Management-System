import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchProduct } from '../api/inventory';
import ProductInfo from '../components/ProductInfo';
import ProductAnalytics from '../components/ProductAnalytics';
import { ArrowLeft, AlertTriangle, Package, Home, Clock } from 'lucide-react';

const ProductPage = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadProduct();
  }, [productId]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const data = await fetchProduct(productId);
      setProduct(data);
    } catch (err) {
      setError('Failed to load product data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const currentTime = new Date().toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-slate-700 border-t-blue-500 mx-auto mb-4"></div>
          <p className="text-slate-400 text-lg">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <div className="bg-slate-800/50 backdrop-blur-xl rounded-xl p-8 border border-slate-700/50 max-w-md mx-auto">
          <AlertTriangle className="mx-auto h-16 w-16 text-red-400 mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">Error Loading Product</h3>
          <p className="text-slate-400 mb-6">{error}</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => navigate('/')}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium px-6 py-3 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl active:scale-95 flex items-center gap-2"
            >
              <Home className="w-4 h-4" />
              Back to Dashboard
            </button>
            <button
              onClick={loadProduct}
              className="bg-slate-700 hover:bg-slate-600 text-white font-medium px-6 py-3 rounded-xl transition-all duration-200 border border-slate-600 hover:border-slate-500"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full h-full">
      {/* Compact Header */}
      <div className="mb-4 bg-slate-800/50 backdrop-blur-xl rounded-xl p-4 border border-slate-700/50 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 px-4 py-2 rounded-lg
             bg-white/5 backdrop-blur-md border border-white/10 
             text-slate-300 hover:text-blue-400 
             hover:shadow-[0_0_10px_rgba(0,123,255,0.3)] 
             transition-all duration-300 group"
            >
              <ArrowLeft className="h-4 w-4 text-slate-400 group-hover:-translate-x-1 transition-transform duration-200" />
              <span className="text-sm font-medium">Back</span>
            </button>


            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
              <Package className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">{product?.name}</h1>
              <p className="text-slate-400 text-sm">Product Analytics & Details • SKU: {product?.sku}</p>
            </div>
          </div>

          <div className="flex items-center space-x-6 text-sm">
            <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-700/50 px-3 py-1.5 rounded-lg">
              <Home className="w-3 h-3" />
              <span>/</span>
              <span className="text-blue-400 font-medium">{product?.name}</span>
            </div>
            <div className="flex items-center space-x-2 text-slate-400 bg-slate-700/50 px-3 py-1.5 rounded-lg">
              <Clock className="w-4 h-4" />
              <span>{currentTime}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-12 gap-6 h-full">
        {/* Left Column - Product Info (30% width) */}
        <div className="col-span-12 lg:col-span-4 h-full">
          <ProductInfo product={product}/>
        </div>

        {/* Right Column - Analytics (70% width) */}
        <div className="col-span-12 lg:col-span-8">
          <ProductAnalytics product={product} />
        </div>
      </div>
    </div>
  );
};

export default ProductPage;