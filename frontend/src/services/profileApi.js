/**
 * CampusConnect Profile API Service
 * Interacts directly with backend /api/profile endpoints
 */

import { API_BASE_URL } from './api';

export async function fetchProfile(token) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/profile`, {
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
      data: data.data
    };
  } catch (error) {
    console.error('Fetch profile network error:', error);
    return {
      success: false,
      status: 500,
      message: 'Failed to fetch profile'
    };
  }
}

export async function updateProfile(profileData, token) {
  try {
    const payload = {
      name: profileData.name ? profileData.name.trim() : undefined,
      bio: profileData.bio !== undefined ? profileData.bio : undefined,
      branch: profileData.branch !== undefined ? profileData.branch : undefined,
      year: profileData.year ? parseInt(profileData.year, 10) : undefined
    };

    const response = await fetch(`${API_BASE_URL}/api/profile`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    return {
      success: response.ok && data.success,
      status: response.status,
      message: data.message,
      data: data.data
    };
  } catch (error) {
    console.error('Update profile network error:', error);
    return {
      success: false,
      status: 500,
      message: 'Failed to update profile'
    };
  }
}
