/**
 * CampusConnect Admin API Service
 * Interacts directly with backend /api/admin endpoints
 */

import { API_BASE_URL } from './api';

export async function fetchAdminDashboard(token) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/admin/dashboard`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();
    return {
      success: response.ok && data.success,
      status: response.status,
      message: data.message,
      user: data.user
    };
  } catch (error) {
    console.error('Fetch admin dashboard network error:', error);
    return {
      success: false,
      status: 500,
      message: 'Unable to connect to the Admin console. Please check your connection.',
      user: null
    };
  }
}
