const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

export const fetchProductLedger = async (productId, limit = 100, offset = 0) => {
  try {
    
    const response = await fetch(`${API_BASE_URL}/products/${productId}/ledger?limit=${limit}&offset=${offset}`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch product ledger: ${response.status}`);
    }
    
    const data = await response.json();
    
    return data; // Return the full response object
  } catch (error) {
    console.error('Error fetching product ledger:', error);
    throw error;
  }
};