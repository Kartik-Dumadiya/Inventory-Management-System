const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

export const fetchProductLedger = async (productId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/products/${productId}/ledger`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch product ledger: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching product ledger:', error);
    throw error;
  }
};

export const fetchSalesVelocity = async (productId, days = 7) => {
  try {
    const response = await fetch(`${API_BASE_URL}/products/${productId}/sales-velocity?days=${days}`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch sales velocity: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching sales velocity:', error);
    throw error;
  }
};