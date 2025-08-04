const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

// Helper function for API calls
const apiCall = async (endpoint) => {
  try {
    const fullUrl = `${API_BASE_URL}${endpoint}`;
    
    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });


    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const jsonData = await response.json();

    return jsonData;
  } catch (error) {
    console.error(`❌ Error fetching ${endpoint}:`, error);
    throw error;
  }
};

// Get inventory status with stock levels
export const fetchInventoryStatus = async () => {
  const response = await apiCall('/inventory-status');
  return response.data;
};

// Get dashboard statistics
export const fetchDashboardStats = async () => {
  const response = await apiCall('/dashboard-stats');
  return response.data;
};

// Get all products
export const fetchProducts = async () => {
  const response = await apiCall('/products');
  return response.data;
};

// Get specific product
export const fetchProduct = async (productId) => {
  const response = await apiCall(`/products/${productId}`);
  return response.data;
};

// Get product ledger (transaction history)
export const fetchProductLedger = async (productId) => {
  const response = await apiCall(`/products/${productId}/ledger`);
  return response;
};

// Get sales velocity
export const fetchSalesVelocity = async (productId, days = 7) => {
  const response = await apiCall(`/products/${productId}/sales-velocity?days=${days}`);
  return response;
};

// Add stock movement
export const addStockMovement = async (productId, quantityChange, reason, notes = '') => {
  try {
    const response = await fetch(`${API_BASE_URL}/stock-movements`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        product_id: productId,
        quantity_change: quantityChange,
        reason: reason,
        notes: notes
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`❌ Error adding stock movement:`, error);
    throw error;
  }
};