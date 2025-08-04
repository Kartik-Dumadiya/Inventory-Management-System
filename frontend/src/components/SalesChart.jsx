import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { fetchSalesVelocity } from '../api/inventory';
import { TrendingUp, Calendar, Target, RefreshCw, AlertCircle } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const SalesChart = ({ productId, compact = false }) => {
  const [salesData, setSalesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (productId) {
      loadSalesData();
    }
  }, [productId]);

  const loadSalesData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetchSalesVelocity(productId, 7);
      const dataArray = response.data || [];
      setSalesData(dataArray);
    } catch (error) {
      console.error('Failed to load sales data:', error);
      setError(error.message);
      setSalesData([]);
    } finally {
      setLoading(false);
    }
  };

  const getMetrics = () => {
    if (!salesData || salesData.length === 0) return { total: 0, average: 0, peak: 0 };
    
    const totalUnits = salesData.reduce((sum, day) => sum + parseInt(day.units_sold || 0), 0);
    const average = (totalUnits / salesData.length).toFixed(1);
    const peak = Math.max(...salesData.map(day => parseInt(day.units_sold || 0)));
    
    return { total: totalUnits, average: parseFloat(average), peak };
  };

  const safeData = Array.isArray(salesData) ? salesData : [];
  const metrics = getMetrics();

  const chartData = {
    labels: safeData.map(item => {
      const date = new Date(item.date);
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
    }),
    datasets: [
      {
        label: 'Units Sold',
        data: safeData.map(item => parseInt(item.units_sold || 0)),
        backgroundColor: 'rgba(59, 130, 246, 0.6)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 2,
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false, // This is crucial
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(30, 41, 59, 0.95)',
        titleColor: '#ffffff',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(59, 130, 246, 0.5)',
        borderWidth: 1,
        cornerRadius: 8,
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(71, 85, 105, 0.3)',
          drawBorder: false,
        },
        ticks: {
          color: '#94a3b8',
          font: {
            size: 11
          }
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(71, 85, 105, 0.3)',
          drawBorder: false,
        },
        ticks: {
          color: '#94a3b8',
          stepSize: 1,
          font: {
            size: 11
          }
        }
      },
    },
  };

  if (loading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-700 border-t-blue-500 mx-auto mb-4"></div>
          <p className="text-slate-400 text-sm">Loading sales analytics...</p>
          <p className="text-slate-500 text-xs mt-1">Fetching performance data</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-96 flex items-center justify-center">
        <div className="bg-slate-700/50 rounded-xl p-6 max-w-sm">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2 text-center">Unable to Load Analytics</h3>
          <p className="text-red-400 text-sm mb-4 text-center">Failed to load sales data</p>
          <button 
            onClick={loadSalesData}
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium px-4 py-2.5 rounded-lg text-sm flex items-center gap-2 mx-auto transition-all duration-200"
          >
            <RefreshCw className="w-4 h-4" />
            Retry Loading
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-hidden">
      {/* Metrics Cards - Fixed height */}
      <div className="grid grid-cols-3 gap-4 mb-5">
        <div className="bg-gradient-to-r from-blue-500/20 to-blue-600/20 border border-blue-500/30 rounded-xl p-4 text-center  transition-transform duration-200">
          <Target className="w-6 h-6 text-blue-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">{metrics.total}</div>
          <div className="text-xs text-blue-300 font-medium">Total Sales</div>
          <div className="text-xs text-slate-400 mt-1">7 days</div>
        </div>
        
        <div className="bg-gradient-to-r from-green-500/20 to-green-600/20 border border-green-500/30 rounded-xl p-4 text-center  transition-transform duration-200">
          <TrendingUp className="w-6 h-6 text-green-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">{metrics.average}</div>
          <div className="text-xs text-green-300 font-medium">Daily Average</div>
          <div className="text-xs text-slate-400 mt-1">per day</div>
        </div>
        
        <div className="bg-gradient-to-r from-purple-500/20 to-purple-600/20 border border-purple-500/30 rounded-xl p-4 text-center  transition-transform duration-200">
          <Calendar className="w-6 h-6 text-purple-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">{metrics.peak}</div>
          <div className="text-xs text-purple-300 font-medium">Peak Day</div>
          <div className="text-xs text-slate-400 mt-1">highest</div>
        </div>
      </div>

      {/* Chart Container - Fixed dimensions */}
      <div className="bg-slate-700/30 rounded-xl p-4 border border-slate-600/30" style={{ height: 'calc(100% - 140px)' }}>
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-md font-semibold text-white">Sales Velocity Trend</h4>
          <button 
            onClick={loadSalesData}
            className="text-slate-400 hover:text-blue-400 transition-colors duration-200 p-1 hover:bg-slate-600/50 rounded"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        
        {safeData.length > 0 ? (
          <div className="w-full" style={{ height: 'calc(100% - 40px)' }}>
            <Bar data={chartData} options={options} />
          </div>
        ) : (
          <div className="text-center py-16 text-slate-400">
            <Calendar className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <h4 className="text-lg font-semibold text-slate-300 mb-2">No Sales Data</h4>
            <p className="text-sm">No sales recorded in the last 7 days</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SalesChart;